/**
 * ゴー・ストレート株式会社 - Google Apps Script Template
 * 
 * このスクリプトをGoogleスプレッドシートのスクリプトエディタに貼り付けてください。
 * 
 * 【設定手順】
 * 1. Googleスプレッドシートを開く
 * 2. 拡張機能 → Apps Script を選択
 * 3. このコードを貼り付け
 * 4. 保存して「デプロイ」→「新しいデプロイ」を選択
 * 5. 種類で「ウェブアプリ」を選択
 * 6. 「次のユーザーとして実行」を「自分」に設定
 * 7. 「アクセスできるユーザー」を「全員」に設定
 * 8. デプロイ後のURLをwebsite/spreadsheet-loader.jsに設定
 */

// シート名の設定
const SHEET_NAMES = {
    LOCAL_GUIDE: 'Local_Guide',    // 観光ガイド
    WORKS: 'Works',                 // 実績
    CEO_MESSAGE: 'CEO_Message'      // 代表メッセージ
};

/**
 * GET リクエストを処理
 * ウェブアプリとしてデプロイするためのエントリーポイント
 */
function doGet(e) {
    try {
        const output = getAllData();
        return ContentService
            .createTextOutput(JSON.stringify(output))
            .setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
        return ContentService
            .createTextOutput(JSON.stringify({ error: error.message }))
            .setMimeType(ContentService.MimeType.JSON);
    }
}

/**
 * 全シートのデータを取得
 */
function getAllData() {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const result = {};

    // Local Guide シート
    try {
        result[SHEET_NAMES.LOCAL_GUIDE] = getSheetData(ss, SHEET_NAMES.LOCAL_GUIDE);
    } catch (e) {
        result[SHEET_NAMES.LOCAL_GUIDE] = [];
    }

    // Works シート
    try {
        result[SHEET_NAMES.WORKS] = getSheetData(ss, SHEET_NAMES.WORKS);
    } catch (e) {
        result[SHEET_NAMES.WORKS] = [];
    }

    // CEO Message シート
    try {
        result[SHEET_NAMES.CEO_MESSAGE] = getSheetData(ss, SHEET_NAMES.CEO_MESSAGE);
    } catch (e) {
        result[SHEET_NAMES.CEO_MESSAGE] = [];
    }

    // メタデータ
    result._meta = {
        lastUpdated: new Date().toISOString(),
        version: '1.0'
    };

    return result;
}

/**
 * 指定シートのデータを取得してJSON形式に変換
 * 
 * @param {Spreadsheet} ss - スプレッドシートオブジェクト
 * @param {string} sheetName - シート名
 * @returns {Array} データ配列
 */
function getSheetData(ss, sheetName) {
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) return [];

    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return []; // ヘッダーのみの場合は空配列

    const headers = data[0];
    const rows = data.slice(1);

    return rows
        .filter(row => row.some(cell => cell !== '')) // 空行をスキップ
        .map(row => {
            const obj = {};
            headers.forEach((header, index) => {
                const key = String(header).trim().toLowerCase().replace(/\s+/g, '_');
                let value = row[index];

                // 日付の整形
                if (value instanceof Date) {
                    value = Utilities.formatDate(value, 'Asia/Tokyo', 'yyyy.MM.dd');
                }

                obj[key] = value;
            });
            return obj;
        });
}

/**
 * テスト用: getAllDataの結果をログ出力
 */
function testGetAllData() {
    const data = getAllData();
    console.log(JSON.stringify(data, null, 2));
}

/**
 * 初期シートを作成（初回セットアップ用）
 */
function createTemplateSheets() {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // Local Guide シート
    createSheetIfNotExists(ss, SHEET_NAMES.LOCAL_GUIDE, [
        ['title', 'category', 'description', 'caption', 'photo_url', 'update_trigger'],
        ['サンプル店舗', 'グルメ', '説明文をここに入力', '代表のコメント', 'Google DriveのURL', new Date()]
    ]);

    // Works シート
    createSheetIfNotExists(ss, SHEET_NAMES.WORKS, [
        ['title', 'category', 'description', 'date', 'location', 'attendance', 'photo_url', 'update_trigger'],
        ['サンプルイベント', 'ライブ企画', '説明文をここに入力', '2024.01.01', '那覇市', '100名', 'Google DriveのURL', new Date()]
    ]);

    // CEO Message シート
    createSheetIfNotExists(ss, SHEET_NAMES.CEO_MESSAGE, [
        ['date', 'message', 'photo_url', 'update_trigger'],
        ['2024.01.01', 'メッセージ内容', 'Google DriveのURL', new Date()]
    ]);

    // データ検証ルールを追加
    addDataValidation(ss);

    SpreadsheetApp.getUi().alert('テンプレートシートを作成しました！');
}

/**
 * シートを作成（存在しない場合）
 */
function createSheetIfNotExists(ss, sheetName, initialData) {
    let sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
        sheet = ss.insertSheet(sheetName);
    }

    // 初期データを設定
    if (initialData && initialData.length > 0) {
        const range = sheet.getRange(1, 1, initialData.length, initialData[0].length);
        range.setValues(initialData);

        // ヘッダー行の書式設定
        const headerRange = sheet.getRange(1, 1, 1, initialData[0].length);
        headerRange.setBackground('#4285F4');
        headerRange.setFontColor('#FFFFFF');
        headerRange.setFontWeight('bold');

        // 列幅の自動調整
        for (let i = 1; i <= initialData[0].length; i++) {
            sheet.autoResizeColumn(i);
        }
    }

    // ヘッダー行を固定
    sheet.setFrozenRows(1);

    return sheet;
}

/**
 * データ検証ルールを追加（誤入力防止）
 */
function addDataValidation(ss) {
    // Local Guide シートのカテゴリ列に選択肢を追加
    const guideSheet = ss.getSheetByName(SHEET_NAMES.LOCAL_GUIDE);
    if (guideSheet) {
        const categoryRule = SpreadsheetApp.newDataValidation()
            .requireValueInList(['グルメ', '絶景スポット', 'エンタメスポット', 'ショッピング', 'その他'])
            .setAllowInvalid(true)
            .build();

        const lastRow = Math.max(guideSheet.getLastRow(), 100);
        guideSheet.getRange(2, 2, lastRow - 1, 1).setDataValidation(categoryRule);
    }

    // Works シートのカテゴリ列に選択肢を追加
    const worksSheet = ss.getSheetByName(SHEET_NAMES.WORKS);
    if (worksSheet) {
        const categoryRule = SpreadsheetApp.newDataValidation()
            .requireValueInList(['ライブ企画', 'ブッキング', '撮影コーディネート', 'イベント運営', 'その他'])
            .setAllowInvalid(true)
            .build();

        const lastRow = Math.max(worksSheet.getLastRow(), 100);
        worksSheet.getRange(2, 2, lastRow - 1, 1).setDataValidation(categoryRule);
    }
}

/**
 * トリガーを設定（定期実行用）
 * 1分ごとにキャッシュを更新する場合に使用
 */
function createTimeTrigger() {
    // 既存のトリガーを削除
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
        if (trigger.getHandlerFunction() === 'updateCache') {
            ScriptApp.deleteTrigger(trigger);
        }
    });

    // 新しいトリガーを作成（1分ごと）
    ScriptApp.newTrigger('updateCache')
        .timeBased()
        .everyMinutes(1)
        .create();

    SpreadsheetApp.getUi().alert('自動更新トリガーを設定しました（1分間隔）');
}

/**
 * キャッシュ更新用（トリガーから呼び出される）
 * 現在はGETリクエストで直接データを返すため、この関数は予備用
 */
function updateCache() {
    // キャッシュストレージを使用する場合はここに実装
    console.log('Cache updated at: ' + new Date().toISOString());
}
