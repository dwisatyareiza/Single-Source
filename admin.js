/**
 * ==========================================================
 * SINGLE SOURCE
 * File : js/admin.js
 * Fungsi : Fitur Administrator
 * ==========================================================
 */


/* ==========================================================
   ADMIN STATE
========================================================== */

let adminDepartment = "GADAI";

let adminEndingProgramList = [];

let adminProgramList = [];

let adminSelectedProgram = null;


/* ==========================================================
   LOGIN ADMIN
========================================================== */

async function handleLoginSubmit(event) {

  event.preventDefault();

  const username = document.getElementById("username").value.trim();

  const password = document.getElementById("password").value.trim();

  if (!username || !password) {

    showToast("Username dan password wajib diisi.", "error");

    return;

  }

  showLoading();

  try {

    const result = await apiLogin(username, password);

    if (!result.success) {

      throw new Error(result.message || "Login gagal.");

    }

    showToast("Login berhasil.", "success");

    document.getElementById("loginForm").reset();

    showPage("adminPage");

    loadAdminPrograms();

  } catch (error) {

    showToast(error.message, "error");

  } finally {

    hideLoading();

  }

}


/* ==========================================================
   LOGOUT ADMIN
========================================================== */

async function handleLogout() {

  showLoading();

  try {

    await apiLogout();

    adminProgramList = [];

    adminSelectedProgram = null;

    showToast("Logout berhasil.", "success");

    showPage("homePage");

  } catch (error) {

    showToast("Logout gagal.", "error");

  } finally {

    hideLoading();

  }

}


/* ==========================================================
   LOAD ADMIN PROGRAM
========================================================== */

async function loadAdminPrograms() {

  const select = document.getElementById("adminDepartmentFilter");

  adminDepartment = select.value;

  showLoading();

  try {

    const programs = await apiGetPrograms(adminDepartment);

    if (!Array.isArray(programs)) {

      throw new Error(programs.message || "Gagal mengambil data program.");

    }

    

    adminProgramList = programs;

    renderAdminProgramTable(programs);

  } catch (error) {

    showToast(error.message, "error");

  } finally {

    hideLoading();

  }

}
const programs = await apiGetPrograms(adminDepartment);

const endingPrograms = await apiGetEndingPrograms(adminDepartment);

adminProgramList = programs;

adminEndingProgramList = endingPrograms;

/* ==========================================================
   RENDER ADMIN TABLE
========================================================== */

function renderAdminProgramTable(programs) {

  const table = document.getElementById("adminProgramTable");

  table.innerHTML = "";

  if (programs.length === 0) {

    table.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">
            Belum ada program pada departemen ini.
          </div>
        </td>
      </tr>
    `;

    return;

  }

  programs.forEach(function(program) {

    const row = document.createElement("tr");

    const description =
      program.deskripsi_singkat && String(program.deskripsi_singkat).trim()
        ? program.deskripsi_singkat
        : "Belum ada deskripsi singkat.";

    row.innerHTML = `
      <td>${escapeHTML(program.id_program)}</td>

      <td>
        <strong>${escapeHTML(program.nama_program)}</strong>
        <br>
        <span style="font-size: 12px; color: #667085;">
          ${escapeHTML(description)}
        </span>
      </td>

      <td>
        ${formatDate(program.tgl_mulai)}
        <br>
        sampai
        <br>
        ${formatDate(program.tgl_selesai)}
      </td>

      <td>
        <span class="badge ${getStatusClass(program.status)}">
          ${escapeHTML(program.status)}
        </span>
      </td>

      <td>
        <div class="table-actions">
          <button class="small-button green" data-action="upload">
            Upload
          </button>

          <button class="small-button yellow" data-action="edit">
            Edit
          </button>

          <button class="small-button red" data-action="archive">
            Arsip
          </button>
        </div>
      </td>
    `;

    row
      .querySelector('[data-action="upload"]')
      .addEventListener("click", function() {

        openUploadPage(program);

      });

    row
      .querySelector('[data-action="edit"]')
      .addEventListener("click", function() {

        openEditProgramForm(program);

      });

    row
      .querySelector('[data-action="archive"]')
      .addEventListener("click", function() {

        archiveSelectedProgram(program);

      });

    table.appendChild(row);

  });

}


/* ==========================================================
   CREATE PROGRAM FORM
========================================================== */

function openCreateProgramForm() {

  adminSelectedProgram = null;

  document.getElementById("programForm").reset();

  document.getElementById("formMode").value = "create";

  document.getElementById("programId").value = "";

  document.getElementById("programDepartment").disabled = false;

  document.getElementById("programFormTitle").textContent = "Tambah Program";

  document.getElementById("gracePeriod").value = 7;

  setProgramDescriptionValue("");

  showPage("programFormPage");

}


/* ==========================================================
   EDIT PROGRAM FORM
========================================================== */

function openEditProgramForm(program) {

  adminSelectedProgram = program;

  document.getElementById("programForm").reset();

  document.getElementById("formMode").value = "edit";

  document.getElementById("programId").value = program.id_program;

  document.getElementById("programDepartment").value = adminDepartment;

  document.getElementById("programDepartment").disabled = true;

  document.getElementById("programName").value = program.nama_program;

  setProgramDescriptionValue(program.deskripsi_singkat || "");

  document.getElementById("startDate").value = normalizeDateInput(program.tgl_mulai);

  document.getElementById("endDate").value = normalizeDateInput(program.tgl_selesai);

  document.getElementById("gracePeriod").value = program.masa_tenggang;

  document.getElementById("programFormTitle").textContent = "Edit Program";

  showPage("programFormPage");

}


/* ==========================================================
   SUBMIT PROGRAM FORM
========================================================== */

async function handleProgramFormSubmit(event) {

  event.preventDefault();

  const mode = document.getElementById("formMode").value;

  const department = document.getElementById("programDepartment").value;

  const programId = document.getElementById("programId").value;

  const namaProgram = document.getElementById("programName").value.trim();

  const deskripsiSingkat = getProgramDescriptionValue();

  const tglMulai = document.getElementById("startDate").value;

  const tglSelesai = document.getElementById("endDate").value;

  const masaTenggang = document.getElementById("gracePeriod").value;

  if (!department || !namaProgram || !tglMulai || !tglSelesai) {

    showToast("Lengkapi seluruh data program.", "error");

    return;

  }

  if (new Date(tglSelesai) < new Date(tglMulai)) {

    showToast("Tanggal selesai tidak boleh sebelum tanggal mulai.", "error");

    return;

  }

  showLoading();

  try {

    let result;

    if (mode === "create") {

      result = await apiCreateProgram({
        department: department,
        nama_program: namaProgram,
        deskripsi_singkat: deskripsiSingkat,
        tgl_mulai: tglMulai,
        tgl_selesai: tglSelesai,
        masa_tenggang: masaTenggang
      });

    } else {

      result = await apiUpdateProgram({
        department: adminDepartment,
        program_id: programId,
        nama_program: namaProgram,
        deskripsi_singkat: deskripsiSingkat,
        tgl_mulai: tglMulai,
        tgl_selesai: tglSelesai,
        masa_tenggang: masaTenggang
      });

    }

    if (!result.success) {

      throw new Error(result.message || "Gagal menyimpan program.");

    }

    showToast("Program berhasil disimpan.", "success");

    showPage("adminPage");

    loadAdminPrograms();

  } catch (error) {

    showToast(error.message, "error");

  } finally {

    hideLoading();

  }

}


/* ==========================================================
   ARCHIVE PROGRAM
========================================================== */

async function archiveSelectedProgram(program) {

  const confirmArchive = confirm(
    "Arsipkan program " + program.nama_program + "?"
  );

  if (!confirmArchive) {

    return;

  }

  showLoading();

  try {

    const result = await apiArchiveProgram(
      adminDepartment,
      program.id_program
    );

    if (!result.success) {

      throw new Error(result.message || "Gagal mengarsipkan program.");

    }

    showToast("Program berhasil diarsipkan.", "success");

    loadAdminPrograms();

  } catch (error) {

    showToast(error.message, "error");

  } finally {

    hideLoading();

  }

}


/* ==========================================================
   OPEN UPLOAD PAGE
========================================================== */

function openUploadPage(program) {

  adminSelectedProgram = program;

  document.getElementById("uploadForm").reset();

  document.getElementById("uploadDepartment").value = adminDepartment;

  document.getElementById("uploadProgramId").value = program.id_program;

  document.getElementById("uploadProgramName").textContent =
    "Upload Dokumen - " + program.nama_program;

  document.getElementById("uploadProgramMeta").textContent =
    adminDepartment + " • " + program.id_program;

  document.getElementById("uploadFile").removeAttribute("multiple");

  showPage("uploadPage");

  loadUploadedDocuments(program.id_program);

}


/* ==========================================================
   CATEGORY CHANGE
========================================================== */

function handleUploadCategoryChange() {

  const category = document.getElementById("uploadCategory").value;

  const fileInput = document.getElementById("uploadFile");

  if (category === "DOKUMENTASI") {

    fileInput.setAttribute("multiple", "multiple");

  } else {

    fileInput.removeAttribute("multiple");

  }

}


/* ==========================================================
   SUBMIT UPLOAD FORM
========================================================== */

async function handleUploadFormSubmit(event) {

  event.preventDefault();

  const department = document.getElementById("uploadDepartment").value;

  const programId = document.getElementById("uploadProgramId").value;

  const kategori = document.getElementById("uploadCategory").value;

  const files = document.getElementById("uploadFile").files;

  if (!department || !programId || !kategori || files.length === 0) {

    showToast("Lengkapi data upload.", "error");

    return;

  }

  showLoading();

  try {

    for (let i = 0; i < files.length; i++) {

      await apiUploadDocument({
        department: department,
        program_id: programId,
        kategori: kategori,
        file: files[i]
      });

    }

    showToast("Dokumen berhasil diupload.", "success");

    document.getElementById("uploadForm").reset();

    document.getElementById("uploadFile").removeAttribute("multiple");

    showPage("adminPage");

    loadAdminPrograms();

  } catch (error) {

    showToast(error.message, "error");

  } finally {

    hideLoading();

  }

}


/* ==========================================================
   LOAD UPLOADED DOCUMENTS
========================================================== */

async function loadUploadedDocuments(programId) {

  let container = document.getElementById("adminUploadedDocumentList");

  if (!container) {

    container = document.createElement("div");

    container.id = "adminUploadedDocumentList";

    container.className = "document-list";

    const uploadForm = document.getElementById("uploadForm");

    uploadForm.insertAdjacentElement("afterend", container);

  }

  container.innerHTML = `
    <div class="empty-state">
      Memuat daftar dokumen...
    </div>
  `;

  try {

    const documents = await apiGetDocuments(
      adminDepartment,
      programId
    );

    renderUploadedDocuments(documents);

  } catch (error) {

    container.innerHTML = `
      <div class="empty-state">
        Gagal memuat dokumen.
      </div>
    `;

  }

}


/* ==========================================================
   RENDER UPLOADED DOCUMENTS
========================================================== */

function renderUploadedDocuments(documents) {

  const container = document.getElementById("adminUploadedDocumentList");

  container.innerHTML = "";

  const title = document.createElement("h3");

  title.textContent = "Dokumen yang Sudah Diupload";

  title.style.marginTop = "28px";

  title.style.marginBottom = "14px";

  container.appendChild(title);

  if (!documents || documents.length === 0) {

    container.innerHTML += `
      <div class="empty-state">
        Belum ada dokumen yang diupload.
      </div>
    `;

    return;

  }

  documents.forEach(function(doc) {

    const item = document.createElement("div");

    item.className = "document-item";

    item.innerHTML = `
      <div>
        <strong>${escapeHTML(doc.kategori)}</strong>
        <br>
        <span>${escapeHTML(doc.nama_file)}</span>
        <br>
        <span>${escapeHTML(doc.upload_at)}</span>
      </div>

      <div class="document-actions">
        <button class="small-button green" data-action="preview">
          Preview
        </button>

        <button class="small-button red" data-action="delete">
          Arsipkan
        </button>
      </div>
    `;

    item
      .querySelector('[data-action="preview"]')
      .addEventListener("click", function() {

        openPreview(doc.file_url);

      });

    item
      .querySelector('[data-action="delete"]')
      .addEventListener("click", function() {

        deleteUploadedDocument(doc);

      });

    container.appendChild(item);

  });

}


/* ==========================================================
   DELETE UPLOADED DOCUMENT
========================================================== */

async function deleteUploadedDocument(doc) {

  const confirmDelete = confirm(
    "Arsipkan dokumen ini?\n\n" +
    doc.nama_file +
    "\n\nDokumen tidak akan tampil lagi di website, tetapi file tetap tersimpan di folder Arsip."
  );

  if (!confirmDelete) {

    return;

  }

  showLoading();

  try {

    const result = await apiDeleteDocument(
      adminDepartment,
      doc.id_dokumen
    );

    if (!result.success) {

      throw new Error(result.message || "Gagal mengarsipkan dokumen.");

    }

    showToast("Dokumen berhasil diarsipkan.", "success");

    loadUploadedDocuments(adminSelectedProgram.id_program);

  } catch (error) {

    showToast(error.message, "error");

  } finally {

    hideLoading();

  }

}


/* ==========================================================
   FORM HELPER
========================================================== */

function getProgramDescriptionValue() {

  const element = document.getElementById("programDescription");

  if (!element) {
    return "";
  }

  return element.value.trim();

}


function setProgramDescriptionValue(value) {

  const element = document.getElementById("programDescription");

  if (!element) {
    return;
  }

  element.value = value || "";

}


/* ==========================================================
   DATE INPUT HELPER
========================================================== */

function normalizeDateInput(value) {

  if (!value) {

    return "";

  }

  const date = new Date(value);

  if (isNaN(date.getTime())) {

    return value;

  }

  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return year + "-" + month + "-" + day;

}

function renderEndingProgramTable(programs){

  const table = document.getElementById("endingProgramTable");

  table.innerHTML = "";

  if(programs.length === 0){

    table.innerHTML = `
      <tr>
        <td colspan="4">
          Belum ada program berakhir.
        </td>
      </tr>
    `;

    return;

  }


  programs.forEach(function(program){

    table.innerHTML += `

      <tr>

        <td>${escapeHTML(program.id_program)}</td>

        <td>
          ${escapeHTML(program.nama_program)}
        </td>

        <td>
          ${formatDate(program.tgl_selesai)}
        </td>

        <td>
          <span class="badge red">
             Berakhir
          </span>
        </td>

      </tr>

    `;

  });

}


/* ==========================================================
   END OF FILE
   js/admin.js
========================================================== */