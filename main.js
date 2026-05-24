document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');
  const loginForm = document.getElementById('login-form');
  const phoneInput = document.getElementById('phone-input');
  const getOtpBtn = document.getElementById('get-otp-btn');
  const otpGroup = document.getElementById('otp-group');
  const otpInput = document.getElementById('otp-input');
  const verifyOtpBtn = document.getElementById('verify-otp-btn');

  // Role Selection Elements
  const roleBtns = document.querySelectorAll('.role-btn');
  const individualFields = document.getElementById('individual-fields');
  const organizationFields = document.getElementById('organization-fields');
  const certUpload = document.getElementById('cert-upload');
  const orgType = document.getElementById('org-type');
  const orgEmail = document.getElementById('org-email');
  const orgDocumentsContainer = document.getElementById('org-documents-container');
  const adminIdText = document.getElementById('admin-id-text');
  const adminIdFile = document.getElementById('admin-id-file');

  const indBtn = document.getElementById('ind-btn');
  const orgBtn = document.getElementById('org-btn');

  let userType = 'individual';

  const logoutBtn = document.getElementById('logout-btn');
  const availableToggle = document.getElementById('available-toggle');
  const availabilityStatus = document.getElementById('availability-status');
  const requestBloodBtn = document.getElementById('request-blood-btn');

  const requestsList = document.getElementById('requests-list');
  const bloodBanksList = document.getElementById('blood-banks-list');
  const toastContainer = document.getElementById('toast-container');

  // New DOM Elements
  const myRequestsSection = document.getElementById('my-requests-section');
  const myRequestsList = document.getElementById('my-requests-list');
  const createRequestModal = document.getElementById('create-request-modal');
  const createRequestForm = document.getElementById('create-request-form');
  const cancelRequestBtn = document.getElementById('cancel-request-btn');
  const reqBloodGroup = document.getElementById('req-blood-group');
  const reqLocation = document.getElementById('req-location');
  const reqUnits = document.getElementById('req-units');
  const reqUrgent = document.getElementById('req-urgent');

  const matchingDonorsModal = document.getElementById('matching-donors-modal');
  const closeDonorsBtn = document.getElementById('close-donors-btn');
  const matchingDonorsList = document.getElementById('matching-donors-list');
  const matchingSubtitle = document.getElementById('matching-subtitle');

  const hamburgerBtn = document.getElementById('hamburger-btn');
  const sidebar = document.getElementById('sidebar');

  // Hospital Dashboard Elements
  const hospitalDashboardView = document.getElementById('hospital-dashboard-view');
  const displayHospitalName = document.getElementById('display-hospital-name');
  const hospRequestsList = document.getElementById('hosp-requests-list');
  const hospDonorsList = document.getElementById('hosp-donors-list');
  const inventoryGrid = document.getElementById('inventory-grid');

  // Mock Data is now fetched from the Python Backend
  let dummyRequests = [];
  let dummyBloodBanks = [];
  let dummyAvailableDonors = [];
  let dummyInventory = [];

  let myRequests = [];

  // --- Utility Functions ---
  const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  };

  const switchView = (hideView, showView) => {
    hideView.classList.remove('active');
    setTimeout(() => {
      hideView.classList.add('hidden');
      showView.classList.remove('hidden');
      setTimeout(() => showView.classList.add('active'), 50);
    }, 300);
  };

  // --- Fetch and Render Functions ---
  const loadInitialData = async () => {
    try {
      const [reqRes, bankRes, invRes] = await Promise.all([
        fetch('/api/requests'),
        fetch('/api/blood_banks'),
        fetch('/api/inventory')
      ]);

      if (reqRes.ok) dummyRequests = await reqRes.json();
      if (bankRes.ok) dummyBloodBanks = await bankRes.json();
      if (invRes.ok) dummyInventory = await invRes.json();
    } catch (e) {
      console.error("Failed to fetch from backend:", e);
    }
  };

  const renderRequests = () => {
    requestsList.innerHTML = '';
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
            <button class="btn btn-primary item-action accept-btn help-btn">Help Now</button>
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
      requestsList.appendChild(item);
    });
  };

  const renderMyRequests = () => {
    if (myRequests.length === 0) {
      myRequestsSection.style.display = 'none';
      return;
    } else {
      myRequestsSection.style.display = 'block';
    }

    myRequestsList.innerHTML = '';
    myRequests.forEach((req, index) => {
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

  const showMatchingDonors = async (bloodGroup) => {
    try {
      const res = await fetch(`/api/donors?bloodGroup=${encodeURIComponent(bloodGroup)}`);
      if (res.ok) {
        dummyAvailableDonors = await res.json();
      }
    } catch (e) {
      console.error("Failed to fetch matching donors:", e);
      dummyAvailableDonors = [];
    }

    const matches = dummyAvailableDonors.slice(0, 10);
    matchingSubtitle.textContent = `Found ${matches.length} matching donors nearby for ${bloodGroup}`;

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

    matchingDonorsModal.classList.remove('hidden');
  };

  const renderBloodBanks = () => {
    bloodBanksList.innerHTML = '';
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
      bloodBanksList.appendChild(item);
    });
  };

  const renderInventory = () => {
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

  const renderHospDashboard = () => {
    // Just re-use the individual dummy lists for the demo
    hospRequestsList.innerHTML = requestsList.innerHTML;
    hospDonorsList.innerHTML = matchingDonorsList.innerHTML || '<div class="empty-state">Donors will appear here</div>';
    renderInventory();
  };

  // --- Event Listeners ---

  // Role Toggle
  if (indBtn) {
    indBtn.addEventListener('click', () => {
      userType = 'individual';
      orgBtn.classList.remove('active');
      indBtn.classList.add('active');

      individualFields.classList.remove('hidden');
      organizationFields.classList.add('hidden');

      otpGroup.classList.add('hidden');
      verifyOtpBtn.classList.add('hidden');
      getOtpBtn.classList.remove('hidden');
      getOtpBtn.innerHTML = 'Get OTP';
      getOtpBtn.disabled = false;
    });
  }

  if (orgBtn) {
    orgBtn.addEventListener('click', () => {
      userType = 'organization';
      indBtn.classList.remove('active');
      orgBtn.classList.add('active');

      individualFields.classList.add('hidden');
      organizationFields.classList.remove('hidden');

      otpGroup.classList.add('hidden');
      verifyOtpBtn.classList.add('hidden');
      getOtpBtn.classList.remove('hidden');
      getOtpBtn.innerHTML = 'Get OTP';
      getOtpBtn.disabled = false;
    });
  }

  // Dynamic Org Documents
  const renderOrgDocs = () => {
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
    }

    docs.forEach(docName => {
      const div = document.createElement('div');
      div.className = 'input-group';
      div.innerHTML = `
        <label>${docName}</label>
        <input type="file" class="org-doc-input" accept=".pdf,.jpg,.png" />
      `;
      orgDocumentsContainer.appendChild(div);
    });
  };

  if (orgType) {
    orgType.addEventListener('change', renderOrgDocs);
  }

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
      // If there are no inputs yet (user hasn't selected a type), then docsValid should be false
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
        if (userType === 'organization') {
          showToast('Verification OTP sent to your Organization Email');
        } else {
          showToast('Demo Mode: Enter 1234 as the OTP');
        }
        otpInput.value = '1234'; // Auto-fill for demo
      }, 500);
    }
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (otpInput.value === '1234') {
      verifyOtpBtn.innerHTML = 'Verifying...';
      verifyOtpBtn.disabled = true;

      // Load initial data from backend before showing dashboard
      await loadInitialData();

      setTimeout(() => {
        showToast('Login Successful!');

        if (userType === 'organization') {
          // Parse hospital name from email
          const email = orgEmail.value;
          const namePart = email.split('@')[0];
          // Capitalize first letter
          const hospName = namePart.charAt(0).toUpperCase() + namePart.slice(1) + (namePart.toLowerCase().includes('hospital') ? '' : ' Hospital');

          displayHospitalName.textContent = hospName;
          switchView(loginView, hospitalDashboardView);

          // Render hospital specific sections
          renderRequests(); // populate main request list so we can copy it
          renderHospDashboard();
        } else {
          switchView(loginView, dashboardView);
          renderRequests();
          renderMyRequests();
          renderBloodBanks();
        }

        verifyOtpBtn.innerHTML = 'Verify & Login';
        verifyOtpBtn.disabled = false;
        loginForm.reset();
        otpGroup.classList.add('hidden');
        verifyOtpBtn.classList.add('hidden');
        getOtpBtn.classList.remove('hidden');
        getOtpBtn.innerHTML = 'Get OTP';
        getOtpBtn.disabled = false;
      }, 1000);
    } else {
      showToast('Please enter a valid 4-digit OTP', 'error');
    }
  });

  logoutBtn.addEventListener('click', () => {
    switchView(dashboardView, loginView);
    showToast('Logged out successfully');
  });

  document.querySelectorAll('.hosp-logout-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchView(hospitalDashboardView, loginView);
      showToast('Logged out successfully');
    });
  });

  hamburgerBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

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

  requestBloodBtn.addEventListener('click', () => {
    createRequestModal.classList.remove('hidden');
  });

  // also allow sidebar click
  document.getElementById('nav-request-blood').addEventListener('click', () => {
    createRequestModal.classList.remove('hidden');
    sidebar.classList.remove('open');
  });

  cancelRequestBtn.addEventListener('click', () => {
    createRequestModal.classList.add('hidden');
    createRequestForm.reset();
  });

  createRequestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newReq = {
      bloodGroup: reqBloodGroup.value,
      location: reqLocation.value,
      units: reqUnits.value,
      urgent: reqUrgent.checked,
      status: 'Active'
    };
    myRequests.push(newReq);

    createRequestModal.classList.add('hidden');
    createRequestForm.reset();
    showToast('Blood request broadcasted successfully!');
    renderMyRequests();

    showMatchingDonors(newReq.bloodGroup);
  });

  closeDonorsBtn.addEventListener('click', () => {
    matchingDonorsModal.classList.add('hidden');
  });

  myRequestsList.addEventListener('click', (e) => {
    if (e.target.classList.contains('view-matches-btn')) {
      const bg = e.target.getAttribute('data-bg');
      showMatchingDonors(bg);
    }
  });

  requestsList.addEventListener('click', (e) => {
    const listItem = e.target.closest('.list-item');
    if (!listItem) return;
    const index = listItem.dataset.index;

    if (e.target.classList.contains('accept-btn') || e.target.classList.contains('help-btn')) {
      dummyRequests[index].status = 'Accepted';
      console.log("You accepted the request"); // Silent action
      showToast('You accepted the request. The requester has been notified!');
      renderRequests();
    } else if (e.target.classList.contains('ignore-btn')) {
      dummyRequests[index].status = 'Ignored';
      renderRequests();
    }
  });

  bloodBanksList.addEventListener('click', (e) => {
    if (e.target.textContent === 'Directions' && !e.target.disabled) {
      showToast('Opening directions in maps...');
    }
  });

  // --- Specific Logic Requested by User Snippets ---
  document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault(); // Prevent page jump from href="#"
      console.log(link.innerText + " page clicked");
    });
  });

  document.querySelectorAll('.view-all').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      console.log("Showing all requests...");
    });
  });

  document.querySelectorAll('.find-banks-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // The inline click in HTML handles smooth scroll, no alert needed.
      console.log("Opening nearby blood banks...");
    });
  });

  document.querySelectorAll('.request-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // The modal opening logic is handled elsewhere, no alert needed.
      console.log("Request Blood page will open");
    });
  });
});
