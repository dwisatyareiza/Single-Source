/**
 * ==========================================================
 * SINGLE SOURCE
 * File : js/user.js
 * Fungsi : Fitur Pengguna Umum
 * ==========================================================
 */


/* ==========================================================
   USER STATE
========================================================== */

let selectedDepartment = null;

let selectedProgram = null;

let selectedProgramList = [];

let homeProgramData = [];

let currentDepartmentFilter = "ALL";

let currentStatusFilter = "ALL";

let currentSearchKeyword = "";

const USER_DEPARTMENTS = ["GADAI", "NON GADAI", "CHANNEL"];


/* ==========================================================
   HOME PROGRAM DASHBOARD
========================================================== */

async function loadHomeProgramDashboard() {

  selectedDepartment = null;

  const title = document.getElementById("programTitle");
  const subtitle = document.getElementById("programSubtitle");
  const tableBody = document.getElementById("programTableBody");

  if (title) {
    title.textContent = "Jadwal Program Aktif";
  }

  if (subtitle) {
    subtitle.textContent =
      "Program aktif berdasarkan departemen, diurutkan berdasarkan periode terdekat.";
  }

  if (tableBody) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">Memuat daftar program...</div>
        </td>
      </tr>
    `;
  }

  showLoading();

  try {

    const groups = await Promise.all(
      USER_DEPARTMENTS.map(async function(department) {

        try {

          const response = await apiGetPrograms(department);

          const programs = normalizeArrayResponse(response);

          return programs.map(function(program) {

            return {
              ...program,
              department: department
            };

          });

        } catch (error) {

          console.error("Gagal memuat departemen:", department, error);

          return [];

        }

      })
    );

    homeProgramData = groups
      .flat()
      .sort(function(a, b) {

        return getProgramExpiredDate(a).getTime() - getProgramExpiredDate(b).getTime();

      });

    selectedProgramList = homeProgramData;

    updateHomeStats(homeProgramData);

    applyHomeProgramFilters();

    updateLastUpdateText();

  } catch (error) {

    console.error(error);

    if (tableBody) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5">
            <div class="empty-state">Gagal memuat daftar program.</div>
          </td>
        </tr>
      `;
    }

    showToast("Gagal memuat daftar program.", "error");

  } finally {

    hideLoading();

  }

}


/* ==========================================================
   FILTER HOME PROGRAM
========================================================== */

function setDepartmentFilter(department) {

  currentDepartmentFilter = department || "ALL";

  const tabs = document.querySelectorAll("[data-filter-department]");

  tabs.forEach(function(tab) {

    tab.classList.remove("active");

    if (tab.getAttribute("data-filter-department") === currentDepartmentFilter) {
      tab.classList.add("active");
    }

  });

  applyHomeProgramFilters();

}


function setStatusFilter(status) {

  currentStatusFilter = status || "ALL";

  applyHomeProgramFilters();

}


function setSearchKeyword(keyword) {

  currentSearchKeyword = String(keyword || "").toLowerCase().trim();

  applyHomeProgramFilters();

}


function applyHomeProgramFilters() {

  let filteredPrograms = homeProgramData.slice();

  if (currentDepartmentFilter !== "ALL") {

    filteredPrograms = filteredPrograms.filter(function(program) {
      return program.department === currentDepartmentFilter;
    });

  }

  if (currentSearchKeyword) {

    filteredPrograms = filteredPrograms.filter(function(program) {

      const text = [
        program.id_program,
        program.nama_program,
        program.deskripsi_singkat,
        program.department,
        program.status
      ].join(" ").toLowerCase();

      return text.includes(currentSearchKeyword);

    });

  }

  if (currentStatusFilter !== "ALL") {

    filteredPrograms = filteredPrograms.filter(function(program) {

      const status = getCalculatedStatus(
        program.tgl_mulai,
        program.tgl_selesai,
        program.masa_tenggang
      );

      if (currentStatusFilter === "AKTIF") {
        return status === "Belum Dimulai" || status === "Berlangsung" || status === "Masa Tenggang";
      }

      if (currentStatusFilter === "AKAN_BERAKHIR") {
        const remainingDays = getRemainingDays(program);
        return remainingDays >= 0 && remainingDays <= 30;
      }

      if (currentStatusFilter === "BERAKHIR") {
        return status === "Selesai";
      }

      return true;

    });

  }

  filteredPrograms.sort(function(a, b) {
    return getProgramExpiredDate(a).getTime() - getProgramExpiredDate(b).getTime();
  });

  renderProgramTable(filteredPrograms);

}


/* ==========================================================
   LOAD PROGRAMS BY DEPARTMENT
========================================================== */

async function loadProgramsByDepartment(department) {

  setDepartmentFilter(department);

}


/* ==========================================================
   RENDER PROGRAM TABLE
========================================================== */

function renderProgramTable(programs) {

  const tableBody = document.getElementById("programTableBody");

  if (!tableBody) {
    return;
  }

  tableBody.innerHTML = "";

  if (!programs || programs.length === 0) {

    tableBody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">
            Belum ada program yang sesuai dengan filter.
          </div>
        </td>
      </tr>
    `;

    return;

  }

  programs.forEach(function(program) {

    const row = document.createElement("tr");

    const remainingDays = getRemainingDays(program);

    const departmentClass = getDepartmentClass(program.department);

    const description =
      program.deskripsi_singkat && String(program.deskripsi_singkat).trim()
        ? program.deskripsi_singkat
        : "Belum ada deskripsi singkat.";

    row.innerHTML = `
      <td>
        <span class="code-badge ${departmentClass}">
          ${escapeHTML(program.id_program || "-")}
        </span>
      </td>

      <td>
        <div class="program-title-cell">
          <strong>${escapeHTML(program.nama_program || "-")}</strong>
          <span class="program-desc">
            ${escapeHTML(description)}
          </span>
        </div>
      </td>

      <td>
        ${formatDate(program.tgl_mulai)}
        <br>
        ${formatDate(program.tgl_selesai)}
      </td>

      <td>
        <span class="remaining-time ${getRemainingClass(remainingDays)}">
          ◷ ${formatRemainingDays(remainingDays)}
        </span>
      </td>

      <td>
  <div class="preview-action">
    <select class="preview-select" aria-label="Pilih dokumen">
      <option value="">Pilih dokumen</option>
      <option value="surat">Surat</option>
      <option value="form">Form</option>
      <option value="flyer">Flyer</option>
      <option value="penetapan">Surat Penetapan</option>
      <option value="lpj">LPJ</option>
      <option value="dokumentasi">Dokumentasi</option>
    </select>
  </div>
</td>
    `;

    const previewSelect = row.querySelector(".preview-select");

    previewSelect.addEventListener("change", function() {
    
      const selectedCategory = previewSelect.value;
    
      if (!selectedCategory) {
        return;
      }
    
      previewProgramDocument(
        program.department,
        program.id_program,
        program.nama_program,
        selectedCategory
      );
    
    });

    tableBody.appendChild(row);

  });

}

async function loadFinishedProgramsDashboard() {

  showLoading();

  try {

    const groups = await Promise.all(
      USER_DEPARTMENTS.map(async function(department){

        const response = await apiGetFinishedPrograms(department);

        const programs = normalizeArrayResponse(response);

        return programs.map(function(program){

          return {
            ...program,
            department: department
          };

        });

      })
    );


    homeProgramData = groups
      .flat()
      .sort(function(a,b){

        return getProgramExpiredDate(a).getTime()
        -
        getProgramExpiredDate(b).getTime();

      });


    selectedProgramList = homeProgramData;


    updateHomeStats(homeProgramData);


    renderProgramTable(homeProgramData);


    const title = document.getElementById("programTitle");

    const subtitle = document.getElementById("programSubtitle");


    if(title){

      title.textContent = "Program Berakhir";

    }


    if(subtitle){

      subtitle.textContent =
      "Daftar program yang telah selesai atau diarsipkan.";

    }


  }
  catch(error){

    console.error(error);

    showToast(
      "Gagal memuat program berakhir.",
      "error"
    );

  }
  finally{

    hideLoading();

  }

}

/* ==========================================================
   INLINE PREVIEW DOCUMENT
========================================================== */

async function previewProgramDocument(department, programId, programName, categoryKey) {

  showLoading();

  try {

    const documentsResponse = await apiGetLatestDocuments(department, programId);

    const documents = normalizeObjectResponse(documentsResponse) || {};

    const selectedDocument = getSelectedPreviewDocument(documents, categoryKey);

    if (!selectedDocument) {
      showToast("Dokumen belum tersedia.", "error");
      return;
    }

    const previewUrl = buildGoogleDrivePreviewUrl(selectedDocument);

    showInlinePreview(
      programName,
      getPreviewCategoryLabel(categoryKey),
      selectedDocument.nama_file,
      previewUrl
    );

  } catch (error) {

    console.error(error);

    showToast(error.message || "Gagal menampilkan preview.", "error");

  } finally {

    hideLoading();

  }

}


function getSelectedPreviewDocument(documents, categoryKey) {

  if (categoryKey === "dokumentasi") {

    if (documents.dokumentasi && documents.dokumentasi.length > 0) {
      return documents.dokumentasi[0];
    }

    return null;

  }

  return documents[categoryKey] || null;

}


function getPreviewCategoryLabel(categoryKey) {

  switch (categoryKey) {

    case "surat":
      return "Surat";

    case "form":
      return "Form";

    case "flyer":
      return "Flyer";

    case "penetapan":
      return "Surat Penetapan";

    case "lpj":
      return "LPJ";

    case "dokumentasi":
      return "Dokumentasi";

    default:
      return "Dokumen";

  }

}


function buildGoogleDrivePreviewUrl(documentData) {

  if (documentData.file_id) {
    return "https://drive.google.com/file/d/" + documentData.file_id + "/preview";
  }

  return documentData.file_url;

}


function showInlinePreview(programName, categoryLabel, fileName, previewUrl) {

  const panel = document.getElementById("inlinePreviewPanel");
  const title = document.getElementById("inlinePreviewTitle");
  const subtitle = document.getElementById("inlinePreviewSubtitle");
  const frame = document.getElementById("inlinePreviewFrame");

  if (!panel || !title || !subtitle || !frame) {
    showToast("Panel preview belum tersedia di index.html.", "error");
    return;
  }

  title.textContent = "Preview " + categoryLabel;
  subtitle.textContent = programName + " • " + fileName;

  frame.src = previewUrl;

  panel.classList.remove("hidden");

  panel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}


function closeInlinePreview() {

  const panel = document.getElementById("inlinePreviewPanel");
  const frame = document.getElementById("inlinePreviewFrame");

  if (frame) {
    frame.src = "";
  }

  if (panel) {
    panel.classList.add("hidden");
  }

}


/* ==========================================================
   UPDATE HOME STATS
========================================================== */

function updateHomeStats(programs) {

  const statProgramAktif = document.getElementById("statProgramAktif");
  const statAkanBerakhir = document.getElementById("statAkanBerakhir");
  const statTotalProgram = document.getElementById("statTotalProgram");

  let aktif = 0;
  let akanBerakhir = 0;

  programs.forEach(function(program) {

    const status = getCalculatedStatus(
      program.tgl_mulai,
      program.tgl_selesai,
      program.masa_tenggang
    );

    if (status === "Belum Dimulai" || status === "Berlangsung" || status === "Masa Tenggang") {
      aktif++;
    }

    const remainingDays = getRemainingDays(program);

    if (remainingDays >= 0 && remainingDays <= 30) {
      akanBerakhir++;
    }

  });

  if (statProgramAktif) {
    statProgramAktif.textContent = aktif;
  }

  if (statAkanBerakhir) {
    statAkanBerakhir.textContent = akanBerakhir;
  }

  if (statTotalProgram) {
    statTotalProgram.textContent = programs.length;
  }

}


function updateLastUpdateText() {

  const lastUpdateText = document.getElementById("lastUpdateText");

  if (!lastUpdateText) {
    return;
  }

  const now = new Date();

  lastUpdateText.textContent =
    "Terakhir diperbarui: " +
    now.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }) +
    " " +
    now.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    }) +
    " WIB";

}


/* ==========================================================
   DETAIL PROGRAM - LEGACY
   Masih dipertahankan agar halaman detail lama tidak error.
========================================================== */

async function openProgramDetail(department, programId) {

  showLoading();

  try {

    const programResponse = await apiGetProgram(department, programId);

    const program = normalizeObjectResponse(programResponse);

    if (!program) {

      throw new Error("Program tidak ditemukan.");

    }

    const documentsResponse = await apiGetLatestDocuments(department, programId);

    const documents = normalizeObjectResponse(documentsResponse) || {};

    selectedDepartment = department;

    selectedProgram = program;

    renderProgramDetail(program, documents, department);

    showPage("detailPage");

  } catch (error) {

    console.error(error);

    showToast(error.message || "Gagal membuka detail program.", "error");

  } finally {

    hideLoading();

  }

}


function renderProgramDetail(program, documents, department) {

  const detailProgramName = document.getElementById("detailProgramName");
  const detailProgramMeta = document.getElementById("detailProgramMeta");

  if (!detailProgramName || !detailProgramMeta) {
    return;
  }

  detailProgramName.textContent = program.nama_program || "-";

  const status = getCalculatedStatus(
    program.tgl_mulai,
    program.tgl_selesai,
    program.masa_tenggang
  );

  detailProgramMeta.innerHTML = `
    ${escapeHTML(department)}
    • ${formatDate(program.tgl_mulai)} - ${formatDate(program.tgl_selesai)}
    • <span class="badge ${getStatusClass(status)}">${escapeHTML(status)}</span>
  `;

  renderDocumentList(documents);

  renderDocumentationList(documents.dokumentasi || []);

}


function renderDocumentList(documents) {

  const container = document.getElementById("documentList");

  if (!container) {
    return;
  }

  container.innerHTML = "";

  documents = documents || {};

  const documentMap = [

    {
      label: "Surat",
      data: documents.surat
    },

    {
      label: "Form",
      data: documents.form
    },

    {
      label: "Flyer",
      data: documents.flyer
    },

    {
      label: "Surat Penetapan",
      data: documents.penetapan
    },

    {
      label: "LPJ",
      data: documents.lpj
    }

  ];

  documentMap.forEach(function(item) {

    const row = document.createElement("div");

    row.className = "document-item";

    if (item.data) {

      row.innerHTML = `
        <div>
          <strong>${escapeHTML(item.label)}</strong>
          <br>
          <span>${escapeHTML(item.data.nama_file)}</span>
        </div>

        <div class="document-actions">
          <button class="small-button green" type="button" data-action="preview">
            Preview
          </button>

          <button class="small-button yellow" type="button" data-action="download">
            Download
          </button>
        </div>
      `;

      row
        .querySelector('[data-action="preview"]')
        .addEventListener("click", function() {

          openPreview(item.data.file_url);

        });

      row
        .querySelector('[data-action="download"]')
        .addEventListener("click", function() {

          openDownload(item.data.file_url);

        });

    } else {

      row.innerHTML = `
        <div>
          <strong>${escapeHTML(item.label)}</strong>
          <br>
          <span>Belum tersedia</span>
        </div>

        <div class="document-actions">
          <button class="small-button gray" type="button" disabled>Preview</button>
          <button class="small-button gray" type="button" disabled>Download</button>
        </div>
      `;

    }

    container.appendChild(row);

  });

}


function renderDocumentationList(documentation) {

  const container = document.getElementById("documentationList");

  if (!container) {
    return;
  }

  container.innerHTML = "";

  if (!documentation || documentation.length === 0) {

    container.innerHTML = `
      <div class="document-item">
        <div>
          <strong>Dokumentasi</strong>
          <br>
          <span>Belum tersedia</span>
        </div>

        <div class="document-actions">
          <button class="small-button gray" type="button" disabled>Preview</button>
          <button class="small-button gray" type="button" disabled>Download</button>
        </div>
      </div>
    `;

    return;

  }

  documentation.forEach(function(file) {

    const item = document.createElement("div");

    item.className = "document-item";

    item.innerHTML = `
      <div>
        <strong>Dokumentasi</strong>
        <br>
        <span>${escapeHTML(file.nama_file)}</span>
      </div>

      <div class="document-actions">
        <button class="small-button green" type="button" data-action="preview">
          Preview
        </button>

        <button class="small-button yellow" type="button" data-action="download">
          Download
        </button>
      </div>
    `;

    item
      .querySelector('[data-action="preview"]')
      .addEventListener("click", function() {

        openPreview(file.file_url);

      });

    item
      .querySelector('[data-action="download"]')
      .addEventListener("click", function() {

        openDownload(file.file_url);

      });

    container.appendChild(item);

  });

}


/* ==========================================================
   DATE & STATUS HELPER
========================================================== */

function sortProgramsByExpiredDate(programs) {

  if (!Array.isArray(programs)) {
    return [];
  }

  return programs.slice().sort(function(a, b) {

    return getProgramExpiredDate(a).getTime() - getProgramExpiredDate(b).getTime();

  });

}


function getProgramExpiredDate(program) {

  const endDate = parseDate(program.tgl_selesai);

  const gracePeriod = Number(program.masa_tenggang || 0);

  if (!endDate) {
    return new Date(9999, 11, 31);
  }

  const expiredDate = new Date(endDate);

  expiredDate.setDate(expiredDate.getDate() + gracePeriod);

  return expiredDate;

}


function getRemainingDays(program) {

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const expiredDate = getProgramExpiredDate(program);

  expiredDate.setHours(0, 0, 0, 0);

  const diffTime = expiredDate.getTime() - today.getTime();

  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));

}


function formatRemainingDays(days) {

  if (days < 0) {
    return "Berakhir";
  }

  if (days === 0) {
    return "Hari ini";
  }

  return days + " hari lagi";

}


function getRemainingClass(days) {

  if (days < 0) {
    return "expired";
  }

  if (days <= 30) {
    return "warning";
  }

  return "";

}


function parseDate(value) {

  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  const stringValue = String(value).trim();

  const dateOnlyMatch = stringValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (dateOnlyMatch) {

    const year = Number(dateOnlyMatch[1]);

    const month = Number(dateOnlyMatch[2]) - 1;

    const day = Number(dateOnlyMatch[3]);

    return new Date(year, month, day);

  }

  const date = new Date(stringValue);

  if (isNaN(date.getTime())) {
    return null;
  }

  return new Date(date.getFullYear(), date.getMonth(), date.getDate());

}


function formatDate(value) {

  const date = value instanceof Date ? value : parseDate(value);

  if (!date) {
    return "-";
  }

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

}


function getCalculatedStatus(startDate, endDate, gracePeriod) {

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const start = parseDate(startDate);

  const end = parseDate(endDate);

  if (!start || !end) {
    return "Status Tidak Valid";
  }

  const deadline = new Date(end);

  deadline.setDate(deadline.getDate() + Number(gracePeriod || 0));

  if (today < start) {

    return "Belum Dimulai";

  }

  if (today >= start && today <= end) {

    return "Berlangsung";

  }

  if (today > end && today <= deadline) {

    return "Masa Tenggang";

  }

  return "Selesai";

}


function getStatusClass(status) {

  switch (status) {

    case "Belum Dimulai":
      return "blue";

    case "Berlangsung":
      return "green";

    case "Masa Tenggang":
      return "yellow";

    case "Selesai":
      return "gray";

    case "Status Tidak Valid":
      return "gray";

    default:
      return "gray";

  }

}


function getDepartmentClass(department) {

  switch (department) {

    case "GADAI":
      return "gadai";

    case "NON GADAI":
      return "non-gadai";

    case "CHANNEL":
      return "channel";

    default:
      return "";

  }

}


/* ==========================================================
   RESPONSE HELPER
========================================================== */

function normalizeArrayResponse(response) {

  if (Array.isArray(response)) {
    return response;
  }

  if (response && Array.isArray(response.data)) {
    return response.data;
  }

  if (response && Array.isArray(response.programs)) {
    return response.programs;
  }

  if (response && response.success === false) {
    throw new Error(response.message || "Request gagal.");
  }

  return [];

}


function normalizeObjectResponse(response) {

  if (!response) {
    return null;
  }

  if (response.success === false) {
    throw new Error(response.message || "Request gagal.");
  }

  if (response.data) {
    return response.data;
  }

  if (response.program) {
    return response.program;
  }

  return response;

}


/* ==========================================================
   SECURITY HELPER
========================================================== */

function escapeHTML(value) {

  if (value === null || value === undefined) {
    return "";
  }

  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}


/* ==========================================================
   END OF FILE
   js/user.js
========================================================== */