/**
 * ==========================================================
 * SINGLE SOURCE
 * File : js/api.js
 * Fungsi : Komunikasi Frontend ke Google Apps Script API
 * ==========================================================
 */


/* ==========================================================
   API CONFIG
========================================================== */

const API_URL = "https://script.google.com/macros/s/AKfycbzhbIEUu5ksUtKQkDgvoXv6efWevuROTw46J4J9DuKGEb2xP2du2FDDDV1ipHjXAtc3dg/exec";


/* ==========================================================
   BASE REQUEST
========================================================== */

async function apiRequest(payload) {

  try {

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    return result;

  } catch (error) {

    return {
      success: false,
      message: "Gagal terhubung ke server.",
      error: error.message
    };

  }

}


/* ==========================================================
   AUTH API
========================================================== */

function apiLogin(username, password) {

  return apiRequest({
    action: "login",
    username: username,
    password: password
  });

}


function apiLogout() {

  return apiRequest({
    action: "logout"
  });

}


/* ==========================================================
   PROGRAM API
========================================================== */

function apiGetPrograms(department) {

  return apiRequest({
    action: "getPrograms",
    department: department
  });

}

function apiGetFinishedPrograms(department) {

  return apiRequest({
    action: "getFinishedPrograms",
    department: department
  });

}


function apiGetProgram(department, programId) {

  return apiRequest({
    action: "getProgram",
    department: department,
    program_id: programId
  });

}


function apiCreateProgram(data) {

  return apiRequest({
    action: "createProgram",
    department: data.department,
    nama_program: data.nama_program,
    deskripsi_singkat: data.deskripsi_singkat || "",
    tgl_mulai: data.tgl_mulai,
    tgl_selesai: data.tgl_selesai,
    masa_tenggang: data.masa_tenggang
  });

}


function apiUpdateProgram(data) {

  return apiRequest({
    action: "updateProgram",
    department: data.department,
    program_id: data.program_id,
    nama_program: data.nama_program,
    deskripsi_singkat: data.deskripsi_singkat || "",
    tgl_mulai: data.tgl_mulai,
    tgl_selesai: data.tgl_selesai,
    masa_tenggang: data.masa_tenggang
  });

}


function apiArchiveProgram(department, programId) {

  return apiRequest({
    action: "archiveProgram",
    department: department,
    program_id: programId
  });

}


/* ==========================================================
   DOCUMENT API
========================================================== */

function apiGetDocuments(department, programId) {

  return apiRequest({
    action: "getDocuments",
    department: department,
    program_id: programId
  });

}


function apiGetLatestDocuments(department, programId) {

  return apiRequest({
    action: "getLatestDocuments",
    department: department,
    program_id: programId
  });

}


async function apiUploadDocument(data) {

  const base64File = await fileToBase64(data.file);

  return apiRequest({
    action: "uploadDocument",
    department: data.department,
    program_id: data.program_id,
    kategori: data.kategori,
    fileName: data.file.name,
    mimeType: data.file.type,
    file: base64File
  });

}


function apiDeleteDocument(department, documentId) {

  return apiRequest({
    action: "deleteDocument",
    department: department,
    document_id: documentId
  });

}


/* ==========================================================
   LOG API
========================================================== */

function apiGetLogs() {

  return apiRequest({
    action: "getLogs"
  });

}


/* ==========================================================
   FILE HELPER
========================================================== */

function fileToBase64(file) {

  return new Promise(function(resolve, reject) {

    const reader = new FileReader();

    reader.onload = function() {

      const result = reader.result;

      const base64 = result.split(",")[1];

      resolve(base64);

    };

    reader.onerror = function() {

      reject(new Error("Gagal membaca file."));

    };

    reader.readAsDataURL(file);

  });

}


/* ==========================================================
   URL HELPER
========================================================== */

function openPreview(url) {

  if (!url) {
    showToast("File belum tersedia.", "error");
    return;
  }

  window.open(url, "_blank");

}


function openDownload(url) {

  if (!url) {
    showToast("File belum tersedia.", "error");
    return;
  }

  window.open(url, "_blank");

}


/* ==========================================================
   END OF FILE
   js/api.js
========================================================== */