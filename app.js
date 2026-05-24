document.addEventListener('DOMContentLoaded', () => {
  localStorage.removeItem("userProfile"); // TEMP reset (run once)
  setTimeout(() => {
    try {
      const profile = JSON.parse(localStorage.getItem("orgProfile"));
      const nameElement = document.querySelector(".user-name");

      if (profile && profile.supervisorName && nameElement) {
        nameElement.textContent = profile.supervisorName;
      }
    } catch (e) {
      console.log("Name update error", e);
    }
  }, 500);
  // ==========================================
  // 1. MOCK DATABASE
  // ==========================================
  let dummyRequests = [
    { id: 1, name: "Rahul Sharma", bloodGroup: "O+", distance: "2.5 km", hospital: "City General Hospital", urgent: true, units: 2, status: "Pending" },
    { id: 2, name: "Anita Desai", bloodGroup: "A-", distance: "4.1 km", hospital: "Metro Care Center", urgent: true, units: 1, status: "Pending" },
    { id: 3, name: "Vikram Singh", bloodGroup: "B+", distance: "5.0 km", hospital: "Sunrise Clinic", urgent: false, units: 3, status: "Pending" },
  ];

  let dummyBloodBanks = [
    { id: 1, name: "Red Cross Blood Bank", distance: "3.0 km", status: "Open Now", phone: "+919876543210" },
    { id: 2, name: "LifeSaver Blood Center", distance: "4.5 km", status: "Open Now", phone: "+919876543210" }
  ];

  let dummyAvailableDonors = [
    { id: 1, name: "Suresh Pillai", bloodGroup: "O+", distance: "1.2 km", phone: "+919876543210" },
    { id: 2, name: "Kiran Reddy", bloodGroup: "O+", distance: "3.5 km", phone: "+919876543210" },
    { id: 3, name: "John Doe", bloodGroup: "A+", distance: "2.0 km", phone: "+919876543210" },
    { id: 4, name: "Neha Gupta", bloodGroup: "B+", distance: "4.2 km", phone: "+919876543210" },
    { id: 5, name: "Manish Kumar", bloodGroup: "O+", distance: "5.5 km", phone: "+919876543210" }
  ];

  let dummyInventory = [
    { group: "A+", units: 12, status: "ok" },
    { group: "A-", units: 2, status: "low" },
    { group: "B+", units: 24, status: "ok" },
    { group: "O+", units: 18, status: "ok" },
    { group: "O-", units: 1, status: "low" },
    { group: "AB+", units: 8, status: "ok" }
  ];

  let myRequests = [];

  // ==========================================
  // 2. ENGINE LOGIC
  // ==========================================
  const findMatchingDonors = (bloodGroup) => dummyAvailableDonors.filter(donor => donor.bloodGroup === bloodGroup);
  const sortDonorsByDistance = (donors) => donors.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
  const getTopMatches = (bloodGroup, limit = 10) => sortDonorsByDistance(findMatchingDonors(bloodGroup)).slice(0, limit);

  // ==========================================
  // 3. DOM ELEMENTS & UTILITIES
  // ==========================================
  const toastContainer = document.getElementById('toast-container');

  const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  };

  const forceViewSwitch = (viewIdToShow) => {
    document.querySelectorAll('.view-container').forEach(view => {
      view.classList.add('hidden');
      view.classList.remove('active');
    });
    const targetView = document.getElementById(viewIdToShow);
    if (targetView) {
      targetView.classList.remove('hidden');
      setTimeout(() => targetView.classList.add('active'), 50);
    }
    window.scrollTo(0, 0);
  };

  const updateSidebarActive = (id) => {
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    if (id) {
      document.querySelectorAll(`#${id}`).forEach(item => item.classList.add('active'));
    }
    const sidebars = document.querySelectorAll('#ind-sidebar, #org-sidebar');
    if (window.innerWidth <= 992) {
      sidebars.forEach(sidebar => sidebar.classList.remove('open'));
    }
  };

  const bindNavigation = () => {
    const binds = [
      { id: 'ind-nav-dashboard', view: 'individual-dashboard-view' },
      { id: 'ind-nav-request-blood', view: 'request-blood-view' },
      { id: 'ind-nav-nearby-requests', view: 'nearby-requests-view' },
      { id: 'ind-nav-my-activity', view: 'activity-view' },
      { id: 'ind-nav-profile', view: 'profile-view' },
      { id: 'org-nav-dashboard', view: 'org-dashboard-view' }
    ];

    binds.forEach(bind => {
      document.querySelectorAll(`#${bind.id}`).forEach(el => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          forceViewSwitch(bind.view);
          updateSidebarActive(bind.id);
        });
      });
    });

    document.querySelectorAll('.go-to-requests-btn, .find-banks-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.showSection) window.showSection('nearby');
      });
    });

    document.querySelectorAll('#ind-request-blood-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.showSection) window.showSection('request');
      });
    });

    const activityCard = document.getElementById('my-activity-card');
    if (activityCard) {
      activityCard.addEventListener('click', () => {
        if (window.showSection) window.showSection('activity');
      });
    }

    document.querySelectorAll('#org-request-blood-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        forceViewSwitch('request-blood-view');
        updateSidebarActive('org-nav-requests');
      });
    });

    document.querySelectorAll('#hamburger-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#ind-sidebar, #org-sidebar').forEach(sb => sb.classList.toggle('open'));
      });
    });
  };

  // ==========================================
  // 4. LOGIN FLOW
  // ==========================================
  const loginForm = document.getElementById('login-form');
  const indBtn = document.getElementById('ind-btn');
  const orgBtn = document.getElementById('org-btn');
  const individualFields = document.getElementById('individual-fields');
  const organizationFields = document.getElementById('organization-fields');
  const otpGroup = document.getElementById('otp-group');
  const getOtpBtn = document.getElementById('get-otp-btn');
  const verifyOtpBtn = document.getElementById('verify-otp-btn');
  const phoneInput = document.getElementById('phone-input');
  const certUpload = document.getElementById('cert-upload');
  const otpInput = document.getElementById('otp-input');

  const orgType = document.getElementById('org-type');
  const orgEmail = document.getElementById('org-email');
  const orgDocumentsContainer = document.getElementById('org-documents-container');
  const adminIdText = document.getElementById('admin-id-text');
  const adminIdFile = document.getElementById('admin-id-file');

  let userType = 'individual';

  if (indBtn && orgBtn) {
    indBtn.addEventListener('click', () => {
      userType = 'individual';
      indBtn.classList.add('active');
      orgBtn.classList.remove('active');
      individualFields.classList.remove('hidden');
      organizationFields.classList.add('hidden');
      resetOtpState();
    });

    orgBtn.addEventListener('click', () => {
      userType = 'organization';
      orgBtn.classList.add('active');
      indBtn.classList.remove('active');
      organizationFields.classList.remove('hidden');
      individualFields.classList.add('hidden');
      resetOtpState();
    });
  }

  const resetOtpState = () => {
    otpGroup.classList.add('hidden');
    verifyOtpBtn.classList.add('hidden');
    getOtpBtn.classList.remove('hidden');
    getOtpBtn.innerHTML = 'Get OTP';
    getOtpBtn.disabled = false;
    otpInput.value = '';
  };

  if (orgType) {
    orgType.addEventListener('change', () => {
      orgDocumentsContainer.innerHTML = '';
      const val = orgType.value;
      if (!val) return;

      let docs = [];
      if (val.includes('Hospital')) {
        docs = ['Registration Certificate', 'Drugs & Cosmetics License', 'NABH Accreditation', 'Organization PAN', 'Address Proof'];
      } else if (val === 'NGO/Foundation') {
        docs = ['Trust/Society Act Certificate', 'NGO PAN', 'Authorization Letter'];
      } else if (val === 'Company/College') {
        docs = ['Organization ID', 'Authorization Letter'];
      } else {
        docs = ['Registration Document'];
      }

      docs.forEach(docName => {
        const div = document.createElement('div');
        div.className = 'input-group';
        div.innerHTML = `
          <label>${docName}</label>
          <input type="file" class="org-doc-input" accept=".pdf,.jpg,.png" required />
        `;
        orgDocumentsContainer.appendChild(div);
      });
    });
  }

  if (getOtpBtn) {
    getOtpBtn.addEventListener('click', () => {
      let isValid = false;

      if (userType === 'individual') {
        if (phoneInput.checkValidity() && phoneInput.value.length === 10 && certUpload.files.length > 0) {
          isValid = true;
        } else {
          showToast('Please enter a 10-digit number and upload a certificate', 'error');
          if (!certUpload.files.length) certUpload.focus();
          phoneInput.reportValidity();
        }
      } else {
        let docsValid = true;
        const docInputs = document.querySelectorAll('.org-doc-input');
        docInputs.forEach(input => {
          if (input.files.length === 0) docsValid = false;
        });
        if (docInputs.length === 0) docsValid = false;

        const adminValid = adminIdText.value.trim() !== '' && adminIdFile.files.length > 0;

        if (orgType.value && orgEmail.checkValidity() && orgEmail.value !== '' && docsValid && adminValid) {
          isValid = true;
        } else {
          showToast('Please complete all Organization fields and upload required documents', 'error');
          orgEmail.reportValidity();
        }
      }

      if (isValid) {
        getOtpBtn.innerHTML = 'Sending...';
        getOtpBtn.disabled = true;
        setTimeout(() => {
          getOtpBtn.classList.add('hidden');
          otpGroup.classList.remove('hidden');
          verifyOtpBtn.classList.remove('hidden');
          showToast('OTP Sent! (Accepts any input for demo)');
        }, 500);
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (otpInput.value.trim().length > 0) {
        verifyOtpBtn.innerHTML = 'Verifying...';
        verifyOtpBtn.disabled = true;

        setTimeout(() => {
          showToast('Login Successful!');

          if (userType === 'organization') {
            document.getElementById('supervisor-setup-modal').classList.remove('hidden');
          } else {
            // Individual Login logic -> check profile completion
            const phone = '+91 ' + phoneInput.value;
            localStorage.setItem('profilePhone', phone);
            
            const rawPhone = phoneInput.value;
            localStorage.setItem("currentUser", rawPhone);

            // initialize profile for new user if it doesn't exist
            let profile = JSON.parse(localStorage.getItem("userProfile"));
            if (!profile) {
              localStorage.setItem("userProfile", JSON.stringify({
                name: "",
                location: "",
                phone: rawPhone
              }));
            }

            const profileCompleted = localStorage.getItem('profileCompleted');
            if (profileCompleted === 'true') {
              forceViewSwitch('dashboardSection');
              updateSidebarActive('dashboardBtn');
              renderLists();
            } else {
              forceViewSwitch('complete-profile-view');
            }
          }

          loginForm.reset();
          resetOtpState();
        }, 800);
      } else {
        showToast('Please enter the OTP.', 'error');
      }
    });
  }

  document.querySelectorAll('#ind-logout-btn, #org-logout-btn, #org-dropdown-logout-btn, .logout-btn-activity').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      // On logout we clear temporary session type if needed, but here we just route to login
      forceViewSwitch('login-view');
      showToast('Logged out successfully');

      // Close dropdown if open
      const dropdownMenu = document.getElementById('org-dropdown-menu');
      if (dropdownMenu) dropdownMenu.classList.remove('show');
    });
  });

  // ==========================================
  // 5. INDIVIDUAL PROFILE COMPLETION
  // ==========================================
  // (Profile completion logic has been moved to DOMContentLoaded listener)

  const applyProfileToUI = () => {
    let profile = JSON.parse(localStorage.getItem("userProfile"));
    if (!profile) profile = { name: "New User", location: "Unknown", phone: "N/A" };

    const pName = profile.name || "New User";
    const pLoc = profile.location || "Unknown";
    const pPhone = profile.phone || "N/A";
    const pBg = 'O+'; // Locked blood group

    const initials = pName.trim().split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase();

    document.querySelectorAll('#header-avatar, .user-profile .avatar:not(#org-header-avatar):not(#org-profile-top-avatar):not(#org-profile-big-avatar), #profile-big-avatar').forEach(el => el.textContent = initials);
    document.querySelectorAll('#header-username, .user-profile .subtitle:not(#org-header-name):not(#org-profile-top-name), .user-name').forEach(el => {
      if (el.id === 'header-username' || el.classList.contains('subtitle') || el.classList.contains('user-name')) {
        if (el.style.color !== 'var(--text-primary)' && !el.id && !el.classList.contains('user-name')) return;
        el.textContent = pName;
      }
    });
    
    const headerLocation = document.getElementById('header-location');
    if (headerLocation) headerLocation.textContent = '📍 ' + pLoc;

    const nameDisplay = document.getElementById('profile-name-display');
    const locationDisplay = document.getElementById('profile-location-display');
    const bgDisplay = document.getElementById('profile-bg-display');
    const phoneDisplay = document.getElementById('profile-phone-display');

    if (nameDisplay) nameDisplay.textContent = pName;
    if (locationDisplay) locationDisplay.textContent = pLoc;
    if (bgDisplay) bgDisplay.textContent = pBg;
    if (phoneDisplay) phoneDisplay.textContent = pPhone;

    const editBgDisplay = document.getElementById('edit-profile-bg-display');
    if (editBgDisplay) editBgDisplay.textContent = pBg;
  };

  // ==========================================
  // 5. SUPERVISOR SETUP FORM
  // ==========================================
  const supervisorSetupForm = document.getElementById('supervisor-setup-form');
  if (supervisorSetupForm) {
    supervisorSetupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const supervisorNameInput = document.getElementById('setup-supervisor-name').value.trim();
      const orgEmailInput = document.getElementById('org-email').value.trim();
      
      let extractedOrgName = 'City Hospital';
      if (orgEmailInput && orgEmailInput.includes('@')) {
        let prefix = orgEmailInput.split('@')[0];
        extractedOrgName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
      }

      const headerProfileName = document.getElementById('header-profile-name');
      if (headerProfileName) headerProfileName.innerText = supervisorNameInput;

      const displayHospitalName = document.getElementById('display-hospital-name');
      if (displayHospitalName) displayHospitalName.innerText = "Welcome, " + extractedOrgName;

      document.getElementById('supervisor-setup-modal').classList.add('hidden');
      forceViewSwitch('org-dashboard-view');
      renderLists();
    });
  }

  // ==========================================
  // 6. ORGANIZATION PROFILE COMPLETION & UI
  // ==========================================
  // ==========================================
  // 6. ORGANIZATION PROFILE COMPLETION & UI
  // ==========================================

  window.saveOrgProfile = function () {
    const name = document.getElementById("supervisorName").value;
    const location = document.getElementById("orgLocation").value;
    const contact = document.getElementById("orgContact").value;
    const file = document.getElementById("orgIdProof").files ? document.getElementById("orgIdProof").files[0] : null;

    if (!name || !location || !contact || !file) {
      alert("Please fill all details");
      return;
    }

    const profile = {
      supervisorName: name,
      location: location,
      contact: contact,
      idProof: true
    };

    // 🔥 overwrite old profile (IMPORTANT)
    localStorage.removeItem("orgProfile");
    localStorage.setItem("orgProfile", JSON.stringify(profile));

    // 🔥 update name instantly in UI
    const nameElement = document.querySelector(".user-name");
    if (nameElement) {
      nameElement.textContent = name;
    }

    // go to dashboard
    showDashboard();
  };

  window.showDashboard = function () {
    forceViewSwitch('org-dashboard-view');
    renderLists();
  };

  const applyOrgProfileToUI = () => {
    const rawData = localStorage.getItem("orgProfile");
    if (!rawData) return;

    try {
      const profile = JSON.parse(rawData);

      if (profile && profile.supervisorName) {
        const nameElement = document.querySelector(".user-name");
        if (nameElement) {
          nameElement.textContent = profile.supervisorName;
        }
      }

      // Keep safe fallbacks for other UI elements that might expect it,
      // but without breaking the user's strict instructions for the main elements
      const initials = (profile.supervisorName || '').trim().split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase();
      const avatarEls = document.querySelectorAll('#org-header-avatar, #org-profile-top-avatar, #org-profile-big-avatar');
      avatarEls.forEach(el => { if (el) el.textContent = initials; });

      const headerLoc = document.getElementById('org-header-location');
      if (headerLoc) headerLoc.textContent = '📍 ' + (profile.location || '');

      const profileNameDisplay = document.getElementById('org-profile-name-display');
      if (profileNameDisplay) profileNameDisplay.textContent = profile.supervisorName || '';
      
      const profileLocDisplay = document.getElementById('org-profile-location-display');
      if (profileLocDisplay) profileLocDisplay.textContent = profile.location || '';
      
      const profileContactDisplay = document.getElementById('org-profile-contact-display');
      if (profileContactDisplay) profileContactDisplay.textContent = profile.contact || '';

    } catch (e) {
      console.error(e);
    }
  };

  // Header Dropdown functionality
  const dropdownTrigger = document.querySelector('.org-dropdown-trigger');
  const dropdownMenu = document.getElementById('org-dropdown-menu');

  if (dropdownTrigger && dropdownMenu) {
    dropdownTrigger.addEventListener('click', (e) => {
      try {
        // Don't toggle if clicking inside the dropdown menu buttons
        if (e.target.closest('.dropdown-menu')) return;
        e.stopPropagation(); // Prevent this click from reaching the document listener
        dropdownMenu.classList.toggle('show');
      } catch (err) {
        console.error('Dropdown trigger click error:', err);
      }
    });
  }

  // Close dropdown on outside click — always safe with null checks
  document.addEventListener('click', (e) => {
    try {
      if (dropdownMenu && dropdownTrigger && !dropdownTrigger.contains(e.target)) {
        dropdownMenu.classList.remove('show');
      }
    } catch (err) {
      console.error('Dropdown close error:', err);
    }
  });

  // Dropdown button actions
  const btnViewOrgProfile = document.getElementById('org-view-profile-btn');
  const btnEditOrgProfile = document.getElementById('org-edit-profile-btn');
  const btnEditOrgProfileMain = document.getElementById('org-edit-profile-btn-main');
  const orgProfileDisplayMode = document.getElementById('org-profile-display-mode');
  const orgProfileEditForm = document.getElementById('org-profile-edit-form');

  if (btnViewOrgProfile) {
    btnViewOrgProfile.addEventListener('click', () => {
      dropdownMenu.classList.remove('show');
      window.showOrgSection('profile');
      if (orgProfileEditForm) orgProfileEditForm.classList.add('hidden');
      if (orgProfileDisplayMode) orgProfileDisplayMode.classList.remove('hidden');
    });
  }

  const openOrgEditForm = () => {
    if (dropdownMenu) dropdownMenu.classList.remove('show');
    window.showOrgSection('profile');

    // Fill the form
    const orgProfile = JSON.parse(localStorage.getItem('orgProfile')) || {};
    document.getElementById('edit-org-name').value = orgProfile.supervisorName || '';
    document.getElementById('edit-org-location').value = orgProfile.location || '';
    document.getElementById('edit-org-contact').value = orgProfile.contact || '';

    if (orgProfileDisplayMode) orgProfileDisplayMode.classList.add('hidden');
    if (orgProfileEditForm) orgProfileEditForm.classList.remove('hidden');
  };

  if (btnEditOrgProfile) btnEditOrgProfile.addEventListener('click', openOrgEditForm);
  if (btnEditOrgProfileMain) btnEditOrgProfileMain.addEventListener('click', openOrgEditForm);

  const cancelOrgEditBtn = document.getElementById('cancel-org-edit-btn');
  if (cancelOrgEditBtn) {
    cancelOrgEditBtn.addEventListener('click', () => {
      if (orgProfileEditForm) orgProfileEditForm.classList.add('hidden');
      if (orgProfileDisplayMode) orgProfileDisplayMode.classList.remove('hidden');
    });
  }

  if (orgProfileEditForm) {
    orgProfileEditForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let orgProfile = JSON.parse(localStorage.getItem('orgProfile')) || {};

      orgProfile.supervisorName = document.getElementById('edit-org-name').value.trim();
      orgProfile.location = document.getElementById('edit-org-location').value.trim();
      orgProfile.contact = document.getElementById('edit-org-contact').value.trim();

      localStorage.setItem('orgProfile', JSON.stringify(orgProfile));

      applyOrgProfileToUI();
      if (orgProfileEditForm) orgProfileEditForm.classList.add('hidden');
      if (orgProfileDisplayMode) orgProfileDisplayMode.classList.remove('hidden');
      showToast('Organization Profile updated successfully!');
    });
  }

  // ==========================================
  // 7. INDIVIDUAL PROFILE EDITING FLOW
  // ==========================================
  const profileDisplayMode = document.getElementById('profile-display-mode');
  const profileEditForm = document.getElementById('profile-edit-form');
  const editProfileBtn = document.getElementById('edit-profile-btn');
  const cancelEditProfileBtn = document.getElementById('cancel-edit-profile-btn');

  if (editProfileBtn && profileEditForm && profileDisplayMode) {
    editProfileBtn.addEventListener('click', () => {
      let profile = JSON.parse(localStorage.getItem("userProfile")) || {};
      document.getElementById('edit-profile-name').value = profile.name || '';
      document.getElementById('edit-profile-location').value = profile.location || '';
      document.getElementById('edit-profile-phone').value = profile.phone || '';

      profileDisplayMode.classList.add('hidden');
      profileEditForm.classList.remove('hidden');
    });

    cancelEditProfileBtn.addEventListener('click', () => {
      profileEditForm.classList.add('hidden');
      profileDisplayMode.classList.remove('hidden');
    });

    profileEditForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let profile = JSON.parse(localStorage.getItem("userProfile")) || {};
      profile.name = document.getElementById('edit-profile-name').value.trim();
      profile.location = document.getElementById('edit-profile-location').value.trim();
      profile.phone = document.getElementById('edit-profile-phone').value.trim();
      
      localStorage.setItem('userProfile', JSON.stringify(profile));
      
      applyProfileToUI();
      profileEditForm.classList.add('hidden');
      profileDisplayMode.classList.remove('hidden');
      showToast('Profile updated successfully!');
    });
  }

  // ==========================================
  // 8. DASHBOARD LOGIC (Rendering lists, interactions)
  // ==========================================

  const renderRequests = () => {
    const targets = [
      document.getElementById('requests-list'),
      document.getElementById('dashboard-requests-list'),
      document.getElementById('hosp-requests-list')
    ].filter(Boolean);

    targets.forEach(list => {
      list.innerHTML = '';
      dummyRequests.forEach((req, index) => {
        const item = document.createElement('div');
        item.className = 'list-item request-card';
        item.dataset.index = index;

        let actionHtml = '';
        if (req.status === 'Accepted') {
          actionHtml = `
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem;">
              <span class="badge badge-success">Accepted</span>
              <a href="tel:+919876543210" class="btn btn-success item-action call-btn" style="text-decoration:none;">📞 Call</a>
            </div>`;
        } else if (req.status === 'Ignored') {
          actionHtml = `<span class="badge" style="background:#e2e8f0; color:#64748b;">Ignored</span>`;
        } else {
          actionHtml = `
            <div style="display:flex; gap:0.5rem; flex-direction:column;">
              <button class="btn btn-primary item-action accept-btn">Help Now</button>
              <button class="btn btn-outline item-action ignore-btn" style="padding: 0.5rem;">Ignore</button>
            </div>`;
        }

        item.innerHTML = `
          <div class="req-main">
            <div class="blood-badge">${req.bloodGroup}</div>
            <div class="req-info">
              <h4>${req.name} ${req.urgent ? '<span class="badge badge-urgent">Urgent</span>' : '<span class="badge badge-needed">Needed</span>'}</h4>
              <div class="req-details">
                <span>🏥 ${req.hospital}</span>
                <span>📍 ${req.distance}</span>
                <span>🩸 ${req.units} Units</span>
              </div>
            </div>
          </div>
          ${actionHtml}
        `;
        list.appendChild(item);
      });
    });
  };

  const renderMyRequests = () => {
    const myRequestsSection = document.getElementById('my-requests-section');
    const myRequestsList = document.getElementById('my-requests-list');
    if (!myRequestsSection || !myRequestsList) return;

    if (myRequests.length === 0) {
      myRequestsSection.style.display = 'none';
      return;
    } else {
      myRequestsSection.style.display = 'block';
    }

    myRequestsList.innerHTML = '';
    myRequests.forEach((req) => {
      const item = document.createElement('div');
      item.className = 'list-item request-card';
      item.innerHTML = `
        <div class="req-main">
          <div class="blood-badge">${req.bloodGroup}</div>
          <div class="req-info">
            <h4>Your Request ${req.urgent ? '<span class="badge badge-urgent">Urgent</span>' : ''}</h4>
            <div class="req-details">
              <span>🏥 ${req.location}</span>
              <span>🩸 ${req.units} Units</span>
              <span style="color:var(--health-green); font-weight:500;">Status: Active</span>
            </div>
          </div>
        </div>
        <button class="btn btn-primary item-action view-matches-btn" data-bg="${req.bloodGroup}">View Matches</button>
      `;
      myRequestsList.appendChild(item);
    });
  };

  const showMatchingDonors = (bloodGroup) => {
    const matchingDonorsModal = document.getElementById('matching-donors-modal');
    const matchingDonorsList = document.getElementById('matching-donors-list');
    const matchingSubtitle = document.getElementById('matching-subtitle');

    const matches = getTopMatches(bloodGroup, 10);
    if (matchingSubtitle) matchingSubtitle.textContent = `Found ${matches.length} matching donors nearby for ${bloodGroup}`;

    if (matchingDonorsList) {
      matchingDonorsList.innerHTML = '';
      if (matches.length === 0) {
        matchingDonorsList.innerHTML = '<div class="empty-state">No matching donors available right now.</div>';
      } else {
        matches.forEach(donor => {
          const item = document.createElement('div');
          item.className = 'list-item';
          item.innerHTML = `
            <div class="req-info">
              <h4 style="margin:0;">${donor.name}</h4>
              <p style="font-size:0.85rem; margin-top:0.25rem;">📍 ${donor.distance} away</p>
            </div>
            <div style="display:flex; align-items:center; gap:1rem;">
               <span class="badge badge-success">Available</span>
               <a href="tel:${donor.phone}" class="btn btn-success item-action" style="text-decoration:none;">📞 Call</a>
            </div>
          `;
          matchingDonorsList.appendChild(item);
        });
      }
    }

    // update hosp donors list if applicable
    const hospDonorsList = document.getElementById('hosp-donors-list');
    if (hospDonorsList && matchingDonorsList) {
      hospDonorsList.innerHTML = matchingDonorsList.innerHTML;
    }

    if (matchingDonorsModal) matchingDonorsModal.classList.remove('hidden');
  };

  const renderBloodBanks = () => {
    const targets = [
      document.getElementById('blood-banks-list'),
      document.getElementById('dashboard-blood-banks-list')
    ].filter(Boolean);

    targets.forEach(list => {
      list.innerHTML = '';
      dummyBloodBanks.forEach(bank => {
        const isClosed = bank.status === "Closed";
        const item = document.createElement('div');
        item.className = 'list-item request-card';
        item.innerHTML = `
          <div class="req-info">
            <h4 style="margin:0;">${bank.name}</h4>
            <div class="req-details" style="margin-top:0.5rem; flex-direction:column; gap:0.25rem;">
              <span>📍 ${bank.distance}</span>
              <span>📞 ${bank.phone}</span>
              <span style="color: ${isClosed ? 'var(--text-secondary)' : 'var(--health-green)'}; font-weight:500;">${bank.status}</span>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:0.5rem;">
            <a href="tel:${bank.phone}" class="btn btn-primary item-action" style="text-decoration:none;">Call</a>
            <button class="btn btn-outline item-action" ${isClosed ? 'disabled' : ''}>Directions</button>
          </div>
        `;
        list.appendChild(item);
      });
    });
  };

  const renderInventory = () => {
    const inventoryGrid = document.getElementById('inventory-grid');
    if (!inventoryGrid) return;
    inventoryGrid.innerHTML = '';
    dummyInventory.forEach(item => {
      const isLow = item.status === 'low';
      const card = document.createElement('div');
      card.className = 'inventory-card';
      card.innerHTML = `
        <h4>${item.group}</h4>
        <div class="units">${item.units} Units</div>
        <span class="${isLow ? 'status-low' : 'status-ok'}">${isLow ? 'Low Stock' : 'Available'}</span>
      `;
      inventoryGrid.appendChild(card);
    });
  };

  const renderLists = () => {
    renderRequests();
    renderMyRequests();
    renderBloodBanks();
    renderInventory();

    // Prefill hosp donors list with some initial donors just to look nice
    const hospDonorsList = document.getElementById('hosp-donors-list');
    if (hospDonorsList && hospDonorsList.innerHTML.trim() === '') {
      showMatchingDonors('O+'); // dummy initial state
      const matchingDonorsModal = document.getElementById('matching-donors-modal');
      if (matchingDonorsModal) matchingDonorsModal.classList.add('hidden'); // hide the modal it spawned
    }
  };

  // Interactions inside lists
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('accept-btn')) {
      const listItem = e.target.closest('.list-item');
      if (listItem && listItem.dataset.index !== undefined) {
        dummyRequests[listItem.dataset.index].status = 'Accepted';
        showToast('You accepted the request. The requester has been notified!');
        renderRequests();
      }
    } else if (e.target.classList.contains('ignore-btn')) {
      const listItem = e.target.closest('.list-item');
      if (listItem && listItem.dataset.index !== undefined) {
        dummyRequests[listItem.dataset.index].status = 'Ignored';
        renderRequests();
      }
    } else if (e.target.classList.contains('view-matches-btn')) {
      const bg = e.target.getAttribute('data-bg');
      showMatchingDonors(bg);
    } else if (e.target.textContent === 'Directions' && !e.target.disabled) {
      showToast('Opening directions in maps...');
    }
  });

  const closeDonorsBtn = document.getElementById('close-donors-btn');
  if (closeDonorsBtn) {
    closeDonorsBtn.addEventListener('click', () => {
      document.getElementById('matching-donors-modal').classList.add('hidden');
    });
  }

  // Toggle availability
  const availableToggle = document.getElementById('available-toggle');
  const availabilityStatus = document.getElementById('availability-status');
  if (availableToggle && availabilityStatus) {
    availableToggle.addEventListener('click', () => {
      availableToggle.classList.toggle('active');
      if (availableToggle.classList.contains('active')) {
        availableToggle.style.backgroundColor = 'var(--health-green)';
        availabilityStatus.textContent = 'You are Available';
        availabilityStatus.style.color = 'white';
        showToast('You are now marked as Available for donation');
      } else {
        availableToggle.style.backgroundColor = '#ccc';
        availabilityStatus.textContent = 'You are Unavailable';
        availabilityStatus.style.color = 'rgba(255,255,255,0.6)';
        showToast('You are now marked as Unavailable');
      }
    });
  }

  // Create Request Form
  const createRequestForm = document.getElementById('create-request-form');
  if (createRequestForm) {
    createRequestForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const reqBloodGroup = document.getElementById('req-blood-group');
      const reqLocation = document.getElementById('req-location');
      const reqUnits = document.getElementById('req-units');
      const reqUrgent = document.getElementById('req-urgent');

      const newReq = {
        bloodGroup: reqBloodGroup.value,
        location: reqLocation.value,
        units: reqUnits.value,
        urgent: reqUrgent.checked,
        status: 'Active'
      };
      myRequests.push(newReq);

      forceViewSwitch('dashboard-view');
      updateSidebarActive('nav-dashboard');
      createRequestForm.reset();
      showToast('Blood request broadcasted successfully!');
      renderLists();

      setTimeout(() => {
        showMatchingDonors(newReq.bloodGroup);
      }, 500);
    });
  }

  // Initial setup
  const initApp = () => {
    bindNavigation();
    applyProfileToUI();
    applyOrgProfileToUI();

    // Check if user is already logged in conceptually, for now default to login-view
    forceViewSwitch('login-view');
  };

  initApp();
  
  try {
    const profile = JSON.parse(localStorage.getItem("userProfile"));
    if (profile && profile.name) {
      const el = document.querySelector(".user-name");
      if (el) el.innerText = profile.name;
    }
  } catch(e) {}
});
function updateOrgName() {
  const profile = JSON.parse(localStorage.getItem("orgProfile"));
  const nameElement = document.querySelector(".user-name");

  if (!nameElement) return;

  if (profile && profile.supervisorName) {
    nameElement.textContent = profile.supervisorName;
  } else {
    nameElement.textContent = "Organization";
  }
}

// ----------------------------------
// SECTION SWITCHING SYSTEM
// ----------------------------------

document.addEventListener("DOMContentLoaded", function() {
  const sections = {
    dashboard: document.getElementById("dashboardOverview"),
    request: document.getElementById("requestSection"),
    activity: document.getElementById("activitySection"),
    profile: document.getElementById("profileSection"),
    nearby: document.getElementById("nearbySection")
  };

  const navButtons = {
    dashboard: document.getElementById("dashboardBtn"),
    request: document.getElementById("requestBtn"),
    activity: document.getElementById("activityBtn"),
    profile: document.getElementById("profileBtn"),
    nearby: document.getElementById("nearbyBtn")
  };

  window.showSection = function(sectionName) {
    if (!sections[sectionName]) return;
    
    Object.values(sections).forEach(sec => {
      if (sec) sec.style.display = "none";
    });
    sections[sectionName].style.display = "block";

    Object.values(navButtons).forEach(btn => {
      if (btn && btn.querySelector('.nav-item')) {
        btn.querySelector('.nav-item').classList.remove('active');
      }
    });
    if (navButtons[sectionName] && navButtons[sectionName].querySelector('.nav-item')) {
      navButtons[sectionName].querySelector('.nav-item').classList.add('active');
    }
  };

  if (navButtons.dashboard) navButtons.dashboard.onclick = (e) => { e.preventDefault(); window.showSection("dashboard"); };
  if (navButtons.request) navButtons.request.onclick = (e) => { e.preventDefault(); window.showSection("request"); };
  if (navButtons.activity) navButtons.activity.onclick = (e) => { e.preventDefault(); window.showSection("activity"); };
  if (navButtons.profile) navButtons.profile.onclick = (e) => { e.preventDefault(); window.showSection("profile"); };
  if (navButtons.nearby) navButtons.nearby.onclick = (e) => { e.preventDefault(); window.showSection("nearby"); };

  const orgSections = {
    dashboard: document.getElementById("orgDashboardSection"),
    requests: document.getElementById("orgRequestsSection"),
    findBanks: document.getElementById("orgFindBanksSection"),
    profile: document.getElementById("orgProfileSection")
  };

  const orgNavButtons = {
    dashboard: document.getElementById("orgDashboardBtn"),
    requests: document.getElementById("orgRequestsBtn"),
    findBanks: document.getElementById("orgFindBanksBtn"),
    profile: document.getElementById("orgProfileBtn")
  };

  window.showOrgSection = function(sectionName) {
    if (!orgSections[sectionName]) return;
    Object.values(orgSections).forEach(sec => {
      if (sec) sec.style.display = "none";
    });
    orgSections[sectionName].style.display = "block";

    Object.values(orgNavButtons).forEach(btn => {
      if (btn && btn.querySelector('.nav-item')) {
        btn.querySelector('.nav-item').classList.remove('active');
      }
    });
    if (orgNavButtons[sectionName] && orgNavButtons[sectionName].querySelector('.nav-item')) {
      orgNavButtons[sectionName].querySelector('.nav-item').classList.add('active');
    }
  };

  if (orgNavButtons.dashboard) orgNavButtons.dashboard.onclick = (e) => { e.preventDefault(); window.showOrgSection("dashboard"); };
  if (orgNavButtons.requests) orgNavButtons.requests.onclick = (e) => { e.preventDefault(); window.showOrgSection("requests"); };
  if (orgNavButtons.findBanks) orgNavButtons.findBanks.onclick = (e) => { e.preventDefault(); window.showOrgSection("findBanks"); };
  if (orgNavButtons.profile) orgNavButtons.profile.onclick = (e) => { e.preventDefault(); window.showOrgSection("profile"); };

  // Blood bank search logic
  const orgBankSearch = document.getElementById("org-bank-search");
  const orgBankResults = document.getElementById("org-bank-results");
  if (orgBankSearch && orgBankResults) {
    orgBankSearch.addEventListener("input", (e) => {
      const val = e.target.value.toLowerCase();
      orgBankResults.innerHTML = "";
      if (!val) return;
      const dummyBanks = [
        { name: "Red Cross Blood Bank", distance: "3.0 km", status: "Open Now", phone: "+919876543210" },
        { name: "LifeSaver Blood Center", distance: "4.5 km", status: "Open Now", phone: "+919876543210" }
      ];
      const matches = dummyBanks.filter(b => b.name.toLowerCase().includes(val));
      if (matches.length > 0) {
        matches.forEach(bank => {
          orgBankResults.innerHTML += `
            <div class="list-item request-card">
              <div class="req-info">
                <h4 style="margin:0;">${bank.name}</h4>
                <div class="req-details" style="margin-top:0.5rem; flex-direction:column; gap:0.25rem;">
                  <span>📍 ${bank.distance}</span>
                  <span>📞 ${bank.phone}</span>
                </div>
              </div>
            </div>`;
        });
      } else {
        orgBankResults.innerHTML = `<div class="empty-state">No blood banks nearby</div>`;
      }
    });
  }
  // Load profile and set default section
  try {
    const profile = JSON.parse(localStorage.getItem("userProfile"));
    if (profile && profile.name) {
      document.querySelectorAll(".user-name, #header-username, .user-profile .subtitle:not(#org-header-name):not(#org-profile-top-name)").forEach(el => {
        el.textContent = profile.name;
      });
    }
  } catch(e) {}
  
  if (localStorage.getItem("profileCompleted") === "true") {
      window.showSection("dashboard");
  }
  const saveProfileBtn = document.getElementById("saveProfileBtn");
  if (saveProfileBtn) {
    saveProfileBtn.onclick = () => {
      const name = document.getElementById("nameInput").value.trim();
      const location = document.getElementById("locationInput").value.trim();
      const cpIdProof = document.getElementById("cp-id");
      const cpError = document.getElementById('cp-error');

      const hasFile = cpIdProof && cpIdProof.files && cpIdProof.files.length > 0;

      if (!name || !location || !hasFile) {
        if (cpError) cpError.style.display = 'block';
        return;
      }
      if (cpError) cpError.style.display = 'none';

      let profile = JSON.parse(localStorage.getItem("userProfile"));
      if (!profile) profile = {}; // safety fallback

      profile.name = name;
      profile.location = location;

      localStorage.setItem("userProfile", JSON.stringify(profile));
      localStorage.setItem("profileCompleted", "true"); // added so login flow knows it's done

      applyProfileToUI();
      
      forceViewSwitch('dashboardSection');
      const dBtn = document.getElementById("dashboardBtn");
      if (dBtn) dBtn.click();
      
      renderLists();
      showToast('Profile completed! Welcome to BloodConnect.');
    };
  }
});

// ==========================================
// 9. SAFE CLICK BINDINGS FOR INDIVIDUAL DASHBOARD
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    function safeBindClick(elementId, callback) {
        const el = document.getElementById(elementId);
        if (el) {
            // Remove old listeners to prevent double-firing conflicts
            const newEl = el.cloneNode(true);
            el.parentNode.replaceChild(newEl, el);

            newEl.addEventListener('click', (e) => {
                e.preventDefault();
                try {
                    callback(e, newEl);
                } catch (error) {
                    console.error(`Error on button ${elementId}:`, error);
                }
            });
        }
    }

    // Helper to switch view safely avoiding ReferenceError
    const safeForceSwitch = (viewId) => {
        let switched = false;
        try {
            if (typeof forceViewSwitch === 'function') {
                forceViewSwitch(viewId);
                switched = true;
            }
        } catch (e) {}

        if (!switched) {
            document.querySelectorAll('.view-container').forEach(view => {
                view.classList.add('hidden');
                view.classList.remove('active');
            });
            const targetView = document.getElementById(viewId);
            if (targetView) {
                targetView.classList.remove('hidden');
                setTimeout(() => targetView.classList.add('active'), 50);
                switched = true;
            }
            window.scrollTo(0, 0);
        }
        return switched;
    };

    // 1. Dashboard Link
    safeBindClick('dashboardBtn', () => {
        safeForceSwitch('dashboardSection');
        if (window.showSection) window.showSection('dashboard');
    });

    // 2. Request Blood Link / Button
    const reqBloodAction = () => {
        safeForceSwitch('dashboardSection');
        if (window.showSection) window.showSection('dashboard'); // Switch back to the Dashboard
        const reqModal = document.getElementById('create-request-modal');
        if (reqModal) reqModal.classList.remove('hidden');
    };
    safeBindClick('requestBtn', reqBloodAction);
    safeBindClick('ind-request-blood-btn', reqBloodAction);

    // 3. Nearby Requests / Blood Banks
    safeBindClick('nearbyBtn', () => {
        safeForceSwitch('dashboardSection');
        if (window.showSection) window.showSection('nearby');
        setTimeout(() => {
            const reqSection = document.getElementById('requests-list') || document.getElementById('blood-banks-section');
            if (reqSection) reqSection.scrollIntoView({behavior: 'smooth', block: 'start'});
        }, 100);
    });

    // 4. My Activity Link
    safeBindClick('activityBtn', () => {
        safeForceSwitch('dashboardSection');
        if (window.showSection) window.showSection('activity');
    });

    // 5. Profile Link
    safeBindClick('profileBtn', () => {
        safeForceSwitch('dashboardSection');
        if (window.showSection) window.showSection('profile');
    });
});