/**
 * ==========================================================
 * SINGLE SOURCE
 * File : js/app.js
 * Fungsi : Inisialisasi Aplikasi Frontend
 * ==========================================================
 */


/* ==========================================================
   APP INITIALIZATION
========================================================== */

document.addEventListener("DOMContentLoaded", function () {

  initializeNavigation();

  initializeUserEvents();

  initializeAdminEvents();

  initializeDefaultView();

});


/* ==========================================================
   DEFAULT VIEW
========================================================== */

function initializeDefaultView() {

  showPage("homePage");

  setActiveSidebar("btnHomeSide");

  if (!checkApiConfiguration()) {
    return;
  }

  if (typeof loadHomeProgramDashboard === "function") {

    loadHomeProgramDashboard();

  }

}


/* ==========================================================
   NAVIGATION EVENTS
========================================================== */

function initializeNavigation() {

  const btnHome = document.getElementById("btnHome");

  const btnHomeSide = document.getElementById("btnHomeSide");

  const btnAdminLogin = document.getElementById("btnAdminLogin");

  const btnAdminLoginSide = document.getElementById("btnAdminLoginSide");

  const btnBackToHome = document.getElementById("btnBackToHome");

  const btnSidebarProgramAktif = document.getElementById("btnSidebarProgramAktif");

  const btnSidebarAkanBerakhir = document.getElementById("btnSidebarAkanBerakhir");

  const btnSidebarProgramBerakhir = document.getElementById("btnSidebarProgramBerakhir");

  const btnMobileMenu = document.getElementById("btnMobileMenu");

  const mobileSidebarOverlay = document.getElementById("mobileSidebarOverlay");

  const appSidebar = document.querySelector(".app-sidebar");


  /* MOBILE SIDEBAR */

  if (btnMobileMenu && appSidebar && mobileSidebarOverlay) {

    btnMobileMenu.addEventListener("click", function () {

      appSidebar.classList.add("active");

      mobileSidebarOverlay.classList.add("active");

    });

    mobileSidebarOverlay.addEventListener("click", function () {

      closeMobileSidebar();

    });

  }


  /* HEADER HOME */

  if (btnHome) {

    btnHome.addEventListener("click", function () {

      openHomePage();

    });

  }


  /* SIDEBAR HOME */

  if (btnHomeSide) {

    btnHomeSide.addEventListener("click", function () {

      openHomePage();

      closeMobileSidebar();

    });

  }


  /* HEADER LOGIN ADMIN */

  if (btnAdminLogin) {

    btnAdminLogin.addEventListener("click", function () {

      showPage("loginPage");

      setActiveSidebar("btnAdminLoginSide");

    });

  }


  /* SIDEBAR LOGIN ADMIN */

  if (btnAdminLoginSide) {

    btnAdminLoginSide.addEventListener("click", function () {

      showPage("loginPage");

      setActiveSidebar("btnAdminLoginSide");

      closeMobileSidebar();

    });

  }


  /* BACK TO HOME */

  if (btnBackToHome) {

    btnBackToHome.addEventListener("click", function () {

      openHomePage();

    });

  }


  /* SIDEBAR PROGRAM AKTIF */

  if (btnSidebarProgramAktif) {

    btnSidebarProgramAktif.addEventListener("click", function () {

      showPage("homePage");

      setActiveSidebar("btnSidebarProgramAktif");

      const statusFilter = document.getElementById("programStatusFilter");

      if (statusFilter) {
        statusFilter.value = "AKTIF";
      }

      if (typeof setStatusFilter === "function") {
        setStatusFilter("AKTIF");
      }

      closeMobileSidebar();

    });

  }


  /* SIDEBAR PROGRAM AKAN BERAKHIR */

  if (btnSidebarAkanBerakhir) {

    btnSidebarAkanBerakhir.addEventListener("click", function () {

      showPage("homePage");

      setActiveSidebar("btnSidebarAkanBerakhir");

      const statusFilter = document.getElementById("programStatusFilter");

      if (statusFilter) {
        statusFilter.value = "AKAN_BERAKHIR";
      }

      if (typeof setStatusFilter === "function") {
        setStatusFilter("AKAN_BERAKHIR");
      }

      closeMobileSidebar();

    });

  }


  /* SIDEBAR PROGRAM BERAKHIR */
  if (btnSidebarProgramBerakhir) {

    btnSidebarProgramBerakhir.addEventListener("click", function () {
  
  
      showPage("homePage");
  
  
      setActiveSidebar(
        "btnSidebarProgramBerakhir"
      );
  
  
      if(typeof loadFinishedProgramsDashboard === "function"){
  
        loadFinishedProgramsDashboard();
  
      }
  
  
      closeMobileSidebar();
  
  
    });
  
  }
}


/* ==========================================================
   OPEN HOME PAGE
========================================================== */

function openHomePage() {

  showPage("homePage");

  setActiveSidebar("btnHomeSide");

  const statusFilter = document.getElementById("programStatusFilter");

  const globalSearchInput = document.getElementById("globalSearchInput");

  if (statusFilter) {
    statusFilter.value = "ALL";
  }

  if (globalSearchInput) {
    globalSearchInput.value = "";
  }

  if (typeof currentDepartmentFilter !== "undefined") {
    currentDepartmentFilter = "ALL";
  }

  if (typeof currentStatusFilter !== "undefined") {
    currentStatusFilter = "ALL";
  }

  if (typeof currentSearchKeyword !== "undefined") {
    currentSearchKeyword = "";
  }

  if (typeof closeInlinePreview === "function") {
    closeInlinePreview();
  }

  if (typeof setDepartmentFilter === "function") {
    setDepartmentFilter("ALL");
  }

  if (typeof setStatusFilter === "function") {
    setStatusFilter("ALL");
  }

  if (typeof loadHomeProgramDashboard === "function") {
    loadHomeProgramDashboard();
  }

}


/* ==========================================================
   SIDEBAR ACTIVE STATE
========================================================== */

function setActiveSidebar(activeId) {

  const links = document.querySelectorAll(".sidebar-link");

  links.forEach(function(link) {

    link.classList.remove("active");

  });

  const activeButton = document.getElementById(activeId);

  if (activeButton) {

    activeButton.classList.add("active");

  }

}


/* ==========================================================
   CLOSE MOBILE SIDEBAR
========================================================== */

function closeMobileSidebar() {

  const appSidebar = document.querySelector(".app-sidebar");

  const mobileSidebarOverlay = document.getElementById("mobileSidebarOverlay");

  if (appSidebar) {

    appSidebar.classList.remove("active");

  }

  if (mobileSidebarOverlay) {

    mobileSidebarOverlay.classList.remove("active");

  }

}


/* ==========================================================
   USER EVENTS
========================================================== */

function initializeUserEvents() {

  const departmentTabs = document.querySelectorAll("[data-filter-department]");

  const statusFilter = document.getElementById("programStatusFilter");

  const globalSearchInput = document.getElementById("globalSearchInput");

  const btnRefreshHome = document.getElementById("btnRefreshHome");

  const btnCloseInlinePreview = document.getElementById("btnCloseInlinePreview");


  /* FILTER DEPARTEMEN */

  departmentTabs.forEach(function(tab) {

    tab.addEventListener("click", function() {

      const department = tab.getAttribute("data-filter-department");

      if (typeof setDepartmentFilter === "function") {

        setDepartmentFilter(department);

      }

    });

  });


  /* FILTER STATUS */

  if (statusFilter) {

    statusFilter.addEventListener("change", function() {

      if (typeof setStatusFilter === "function") {

        setStatusFilter(statusFilter.value);

      }

    });

  }


  /* SEARCH PROGRAM */

  if (globalSearchInput) {

    globalSearchInput.addEventListener("input", function() {

      if (typeof setSearchKeyword === "function") {

        setSearchKeyword(globalSearchInput.value);

      }

    });

  }


  /* REFRESH HOME */

  if (btnRefreshHome) {

    btnRefreshHome.addEventListener("click", function() {

      if (typeof closeInlinePreview === "function") {
        closeInlinePreview();
      }

      if (typeof loadHomeProgramDashboard === "function") {

        loadHomeProgramDashboard();

      }

    });

  }


  /* CLOSE INLINE PREVIEW */

  if (btnCloseInlinePreview) {

    btnCloseInlinePreview.addEventListener("click", function() {

      if (typeof closeInlinePreview === "function") {

        closeInlinePreview();

      }

    });

  }

}


/* ==========================================================
   ADMIN EVENTS
========================================================== */

function initializeAdminEvents() {

  const loginForm = document.getElementById("loginForm");

  const btnLogout = document.getElementById("btnLogout");

  const btnShowCreateProgram = document.getElementById("btnShowCreateProgram");

  const btnRefreshAdmin = document.getElementById("btnRefreshAdmin");

  const adminDepartmentFilter = document.getElementById("adminDepartmentFilter");

  const btnBackToAdmin = document.getElementById("btnBackToAdmin");

  const programForm = document.getElementById("programForm");

  const btnBackFromUpload = document.getElementById("btnBackFromUpload");

  const uploadCategory = document.getElementById("uploadCategory");

  const uploadForm = document.getElementById("uploadForm");


  /* LOGIN */

  if (loginForm && typeof handleLoginSubmit === "function") {

    loginForm.addEventListener("submit", handleLoginSubmit);

  }


  /* LOGOUT */

  if (btnLogout && typeof handleLogout === "function") {

    btnLogout.addEventListener("click", handleLogout);

  }


  /* SHOW CREATE PROGRAM */

  if (btnShowCreateProgram && typeof openCreateProgramForm === "function") {

    btnShowCreateProgram.addEventListener("click", openCreateProgramForm);

  }


  /* REFRESH ADMIN */

  if (btnRefreshAdmin && typeof loadAdminPrograms === "function") {

    btnRefreshAdmin.addEventListener("click", loadAdminPrograms);

  }


  /* FILTER ADMIN DEPARTMENT */

  if (adminDepartmentFilter && typeof loadAdminPrograms === "function") {

    adminDepartmentFilter.addEventListener("change", loadAdminPrograms);

  }


  /* BACK TO ADMIN DASHBOARD */

  if (btnBackToAdmin) {

    btnBackToAdmin.addEventListener("click", function () {

      showPage("adminPage");

      setActiveSidebar("btnAdminLoginSide");

      if (typeof loadAdminPrograms === "function") {

        loadAdminPrograms();

      }

    });

  }


  /* SUBMIT PROGRAM FORM */

  if (programForm && typeof handleProgramFormSubmit === "function") {

    programForm.addEventListener("submit", handleProgramFormSubmit);

  }


  /* BACK FROM UPLOAD */

  if (btnBackFromUpload) {

    btnBackFromUpload.addEventListener("click", function () {

      showPage("adminPage");

      setActiveSidebar("btnAdminLoginSide");

      if (typeof loadAdminPrograms === "function") {

        loadAdminPrograms();

      }

    });

  }


  /* UPLOAD CATEGORY CHANGE */

  if (uploadCategory && typeof handleUploadCategoryChange === "function") {

    uploadCategory.addEventListener("change", handleUploadCategoryChange);

  }


  /* SUBMIT UPLOAD FORM */

  if (uploadForm && typeof handleUploadFormSubmit === "function") {

    uploadForm.addEventListener("submit", handleUploadFormSubmit);

  }

}


/* ==========================================================
   PAGE HANDLER
========================================================== */

function showPage(pageId) {

  const pages = document.querySelectorAll(".page");

  pages.forEach(function (page) {

    page.classList.remove("active");

  });

  const targetPage = document.getElementById(pageId);

  if (!targetPage) {

    showToast("Halaman " + pageId + " tidak ditemukan di index.html.", "error");

    return;

  }

  targetPage.classList.add("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}


/* ==========================================================
   LOADING HANDLER
========================================================== */

function showLoading() {

  const loading = document.getElementById("loadingOverlay");

  if (loading) {

    loading.classList.remove("hidden");

  }

}


function hideLoading() {

  const loading = document.getElementById("loadingOverlay");

  if (loading) {

    loading.classList.add("hidden");

  }

}


/* ==========================================================
   TOAST HANDLER
========================================================== */

function showToast(message, type) {

  const toast = document.getElementById("toast");

  if (!toast) {

    alert(message);

    return;

  }

  toast.textContent = message;

  toast.className = "toast";

  if (type === "success") {

    toast.classList.add("success");

  }

  if (type === "error") {

    toast.classList.add("error");

  }

  toast.classList.remove("hidden");

  setTimeout(function () {

    toast.classList.add("hidden");

  }, 3200);

}


/* ==========================================================
   FORM HELPER
========================================================== */

function resetInputValue(id) {

  const element = document.getElementById(id);

  if (element) {

    element.value = "";

  }

}


function setInputValue(id, value) {

  const element = document.getElementById(id);

  if (element) {

    element.value = value || "";

  }

}


function getInputValue(id) {

  const element = document.getElementById(id);

  if (!element) {

    return "";

  }

  return element.value.trim();

}


/* ==========================================================
   CONFIRMATION HELPER
========================================================== */

function confirmAction(message) {

  return confirm(message);

}


/* ==========================================================
   API URL WARNING
========================================================== */

function checkApiConfiguration() {

  if (typeof API_URL === "undefined") {

    showToast("API_URL belum tersedia.", "error");

    return false;

  }

  if (API_URL === "PASTE_WEB_APP_URL_HERE") {

    showToast("Silakan isi URL Web App pada js/api.js.", "error");

    return false;

  }

  return true;

}


/* ==========================================================
   END OF FILE
   js/app.js
========================================================== */