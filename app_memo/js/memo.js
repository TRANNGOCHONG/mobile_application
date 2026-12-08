"use strict";

/*******************************************************/
/* Additional Point：Sound                             */
/*******************************************************/

// AudioContextの変数
let audioContext;

// 音を再生する関数
function playSound(type) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) {
      return;
    }

    if (!audioContext) {
      audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume().catch(function () {});
    }

    let notes = [];

    // 音の種類を設定
    if (type === "success") {
      notes = [523, 659, 784];
    } else if (type === "error") {
      notes = [330, 220];
    } else if (type === "delete") {
      notes = [784, 523, 330];
    } else if (type === "info") {
      notes = [440, 659];
    } else {
      notes = [440];
    }

    const startTime = audioContext.currentTime;

    for (let i = 0; i < notes.length; i++) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = notes[i];

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      const time = startTime + i * 0.12;

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(0.15, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

      oscillator.start(time);
      oscillator.stop(time + 0.16);
    }
  } catch (error) {
    console.log("音声を再生できません。", error);
  }
}

/*******************************************************/
/* ページ読み込み                                      */
/*******************************************************/

// ページ本体が読み込まれたタイミングで実行するコード
window.addEventListener(
  "DOMContentLoaded",
  function () {
    // 1.localStorageが使えるか確認
    if (typeof localStorage === "undefined") {
      Swal.fire({
        title: "Memo app",
        text: "このブラウザはLocal Storage機能が実装されていません",
        type: "error",
        background: "#ffe4e6",
        confirmButtonColor: "#dc2626",
        allowOutsideClick: false,
      });

      return;
    } else {
      viewStorage(); // localStorageからデータの取得と表示
      saveLocalStorage(); // localStorageへの保存
      delLocalStorage(); // 選択されている行を削除
      allClearLocalStorage(); // localStorageからすべて削除
      selectTable(); // データ選択
    }
  },
  false
);

/*******************************************************/
/* 2.localStorageへの保存                              */
/*******************************************************/

function saveLocalStorage() {
  const save = document.getElementById("save");

  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;

      // 値の入力チェック
      if (key === "" || value === "") {
        // Additional Point：エラー音
        playSound("error");

        Swal.fire({
          title: "Memo app",
          text: "Key、Memoはいずれも必須です。",
          type: "error",

          // Additional Point：エラーの背景色
          background: "#ffe4e6",
          confirmButtonColor: "#dc2626",

          allowOutsideClick: false,
        });

        return;
      } else {
        // 保存確認
        let w_msg =
          "LocalStorageに\n" + key + " " + value + "\nを保存（save）しますか？";

        playSound("question");

        Swal.fire({
          title: "Memo app",
          text: w_msg,
          type: "question",

          // Additional Point：確認の背景色
          background: "#fff4cc",
          confirmButtonColor: "#e5a100",
          cancelButtonColor: "#888888",

          showCancelButton: true,
          allowOutsideClick: false,
        }).then(function (result) {
          // OKが押された場合
          if (result.value === true) {
            localStorage.setItem(key, value);

            viewStorage();

            let w_msg =
              "LocalStorageに" +
              key +
              " " +
              value +
              "を保存（ほぞん）しました。";

            // Additional Point：成功音
            playSound("success");

            Swal.fire({
              title: "Memo app",
              text: w_msg,
              type: "success",

              // Additional Point：成功の背景色
              background: "#dcfce7",
              confirmButtonColor: "#16a34a",

              allowOutsideClick: false,
            });

            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );
}

/*******************************************************/
/* 3.localStorageから選択されている行を削除             */
/*******************************************************/

function delLocalStorage() {
  const del = document.getElementById("del");

  del.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      const chkbox1 = document.getElementsByName("chkbox1");
      const table1 = document.getElementById("table1");

      // 選択されているチェックボックスの数を取得
      let w_cnt = 0;

      // テーブルからデータ選択
      w_cnt = selectCheckBox("del");

      // 1つ以上選択されている場合
      if (w_cnt >= 1) {
        let w_msg =
          "LocalStorageから選択されている" +
          w_cnt +
          "件を削除（delete）しますか？";

        playSound("question");

        Swal.fire({
          title: "Memo app",
          text: w_msg,
          type: "question",
          background: "#fff4cc",
          confirmButtonColor: "#e5a100",
          cancelButtonColor: "#888888",
          showCancelButton: true,
          allowOutsideClick: false,
        }).then(function (result) {
          // OKが押された場合
          if (result.value === true) {
            // 選択されているすべての行を削除
            for (let i = 0; i < chkbox1.length; i++) {
              if (chkbox1[i].checked) {
                localStorage.removeItem(
                  table1.rows[i + 1].cells[1].textContent
                );
              }
            }

            // テーブルを更新
            viewStorage();

            let w_msg =
              "LocalStorageから" + w_cnt + "件を削除（delete）しました。";

            // Additional Point：削除音
            playSound("delete");

            Swal.fire({
              title: "Memo app",
              text: w_msg,
              type: "success",
              background: "#dcfce7",
              confirmButtonColor: "#16a34a",
              allowOutsideClick: false,
            });

            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );

  /*****************************************************/
  /* version-up5 add-str                               */
  /* D：Event Delegation（イベントの委任）             */
  /*****************************************************/

  const table1 = document.getElementById("table1");

  table1.addEventListener(
    "click",
    (e) => {
      // ごみ箱アイコンをクリックした場合
      if (e.target.classList.contains("trash") === true) {
        // クリックされた行を取得
        let tr = e.target.parentNode.parentNode;

        // キーとメモを取得
        let w_key = tr.cells[1].textContent;
        let w_value = tr.cells[2].textContent;

        // 削除確認メッセージ
        let w_msg =
          "LocalStorageから「" + w_key + " " + w_value + "」を削除しますか？";

        playSound("question");

        Swal.fire({
          title: "Memo app",
          text: w_msg,
          type: "question",
          background: "#fff4cc",
          confirmButtonColor: "#e5a100",
          cancelButtonColor: "#888888",
          showCancelButton: true,
          allowOutsideClick: false,
        }).then(function (result) {
          // OKが押された場合
          if (result.value === true) {
            // localStorageから該当するデータを削除
            localStorage.removeItem(w_key);

            // テーブルを更新
            viewStorage();

            // 削除完了メッセージ
            let w_msg =
              "LocalStorageから「" +
              w_key +
              " " +
              w_value +
              "」を削除（delete）しました。";

            playSound("delete");

            Swal.fire({
              title: "Memo app",
              text: w_msg,
              type: "success",
              background: "#dcfce7",
              confirmButtonColor: "#16a34a",
              allowOutsideClick: false,
            });

            // 入力エリアをクリア
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );

  // version-up5 add-end
}

/*******************************************************/
/* 4.localStorageからすべて削除                        */
/*******************************************************/

function allClearLocalStorage() {
  const allclear = document.getElementById("allClear");

  allclear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      let w_msg =
        "LocalStorageのデータをすべて削除（all clear）します。\n" +
        "よろしいですか？";

      playSound("question");

      Swal.fire({
        title: "Memo app",
        text: w_msg,
        type: "question",
        background: "#fff4cc",
        confirmButtonColor: "#e5a100",
        cancelButtonColor: "#888888",
        showCancelButton: true,
        allowOutsideClick: false,
      }).then(function (result) {
        // OKが押された場合
        if (result.value === true) {
          // localStorageを初期化
          localStorage.clear();

          // テーブルを更新
          viewStorage();

          let w_msg = "LocalStorageのデータをすべて削除（all clear）しました。";

          playSound("delete");

          Swal.fire({
            title: "Memo app",
            text: w_msg,
            type: "success",
            background: "#dcfce7",
            confirmButtonColor: "#16a34a",
            allowOutsideClick: false,
          });

          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    },
    false
  );
}

/*******************************************************/
/* 5.データ選択                                        */
/*******************************************************/

function selectTable() {
  const select = document.getElementById("select");

  select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      let w_cnt = selectCheckBox("select");

      // 1つ選択されている場合
      if (w_cnt === 1) {
        // Additional Point：Information
        playSound("info");

        Swal.fire({
          title: "Memo app",
          text: "データを選択（select）しました。",
          type: "info",

          // Additional Point：情報の背景色
          background: "#dbeafe",
          confirmButtonColor: "#2563eb",

          allowOutsideClick: false,
        });
      }
    },
    false
  );
}

/*******************************************************/
/* テーブルからデータ選択                              */
/*******************************************************/

function selectCheckBox(mode) {
  let w_cnt = 0;

  const chkbox1 = document.getElementsByName("chkbox1");
  const table1 = document.getElementById("table1");

  let w_textKey = "";
  let w_textMemo = "";

  // チェックされている行を調べる
  for (let i = 0; i < chkbox1.length; i++) {
    if (chkbox1[i].checked) {
      // 最初にチェックされている行を取得
      if (w_cnt === 0) {
        w_textKey = table1.rows[i + 1].cells[1].textContent;
        w_textMemo = table1.rows[i + 1].cells[2].textContent;
      }

      // チェックボックスの数をカウント
      w_cnt++;
    }
  }

  // 最初にチェックされている行の値を画面にセット
  document.getElementById("textKey").value = w_textKey;
  document.getElementById("textMemo").value = w_textMemo;

  // 選択ボタンの場合
  if (mode === "select") {
    if (w_cnt === 1) {
      return w_cnt;
    } else {
      playSound("error");

      Swal.fire({
        title: "Memo app",
        text: "1つ選択（select）してください。",
        type: "error",
        background: "#ffe4e6",
        confirmButtonColor: "#dc2626",
        allowOutsideClick: false,
      });
    }
  }

  // 削除ボタンの場合
  if (mode === "del") {
    if (w_cnt >= 1) {
      return w_cnt;
    } else {
      playSound("error");

      Swal.fire({
        title: "Memo app",
        text: "1つ以上選択（select）してください。",
        type: "error",
        background: "#ffe4e6",
        confirmButtonColor: "#dc2626",
        allowOutsideClick: false,
      });
    }
  }

  return 0;
}

/*******************************************************/
/* localStorageからデータの取得とテーブルへ表示        */
/*******************************************************/

function viewStorage() {
  const list = document.getElementById("list");

  // HTMLのテーブル初期化
  while (list.rows[0]) {
    list.deleteRow(0);
  }

  // localStorageすべての情報の取得
  for (let i = 0; i < localStorage.length; i++) {
    let w_key = localStorage.key(i);

    // localStorageのキーと値を表示
    let tr = document.createElement("tr");
    let td1 = document.createElement("td");
    let td2 = document.createElement("td");
    let td3 = document.createElement("td");

    // version-up5 A
    let td4 = document.createElement("td");

    list.appendChild(tr);
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);

    // version-up5 B
    tr.appendChild(td4);

    // チェックボックス
    td1.innerHTML = '<input name="chkbox1" type="checkbox">';

    td2.textContent = w_key;
    td3.textContent = localStorage.getItem(w_key);

    // version-up5 C
    // ごみ箱アイコンを表示する
    td4.innerHTML = "<img src='img/trash_icon.png' class='trash' alt='削除'>";
  }

  // jQueryのplugin tablesorterを使ってテーブルのソート
  if (
    typeof jQuery !== "undefined" &&
    typeof jQuery.fn.tablesorter === "function"
  ) {
    $("#table1").tablesorter({
      sortList: [[1, 0]],
    });

    $("#table1").trigger("update");
  }
}
