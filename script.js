// TeamFinder Application Logic
document.addEventListener('DOMContentLoaded', function() {
    const searchForm = document.getElementById('searchForm');
    const createForm = document.getElementById('createForm');
    const searchResults = document.getElementById('searchResults');
    const toast = new bootstrap.Toast(document.getElementById('liveToast'));
    
    // Function to show toast message
    function showToast(message, isSuccess = true) {
        const toastIcon = document.getElementById('toastIcon');
        const toastMessage = document.getElementById('toastMessage');
        
        if (isSuccess) {
            toastIcon.className = 'fas fa-check-circle text-success me-2';
        } else {
            toastIcon.className = 'fas fa-exclamation-circle text-danger me-2';
        }
        
        toastMessage.textContent = message;
        toast.show();
    }
    
    // Check if Firebase is available
    function isFirebaseAvailable() {
        return window.firebase && window.firebase.db && window.firebase.addDoc;
    }
    
    // Load data from Firestore or localStorage
    async function loadData(callback) {
        try {
            // Check if Firebase is available
            if (isFirebaseAvailable()) {
                console.log("Loading data from Firebase");
                const querySnapshot = await window.firebase.getDocs(window.firebase.collection(window.firebase.db, "partners"));
                const partners = [];
                
                querySnapshot.forEach((doc) => {
                    partners.push({ id: doc.id, ...doc.data() });
                });
                
                console.log("Loaded", partners.length, "partners from Firebase");
                callback(partners);
            } else {
                // Fallback to localStorage
                console.log("Firebase not available, loading from localStorage");
                const localData = localStorage.getItem('teamFinderData');
                if (localData) {
                    const partners = JSON.parse(localData);
                    console.log("Loaded", partners.length, "partners from localStorage");
                    callback(partners);
                } else {
                    console.log("No data found in localStorage");
                    callback([]);
                }
            }
        } catch (error) {
            console.error("Error loading data: ", error);
            showToast('Gagal memuat data: ' + error.message, false);
            
            // Fallback to localStorage
            const localData = localStorage.getItem('teamFinderData');
            if (localData) {
                callback(JSON.parse(localData));
            } else {
                callback([]);
            }
        }
    }
    
    // Save data to Firestore or localStorage
    async function saveData(data) {
        try {
            console.log("Attempting to save data:", data);
            
            // Try to save to Firestore first
            if (isFirebaseAvailable()) {
                const docRef = await window.firebase.addDoc(
                    window.firebase.collection(window.firebase.db, "partners"), 
                    data
                );
                console.log("Document written with ID: ", docRef.id);
                showToast('Data berhasil disimpan di Firebase!');
                return true;
            } else {
                // Fallback to localStorage
                console.log("Firebase not available, using localStorage");
                const currentData = JSON.parse(localStorage.getItem('teamFinderData') || '[]');
                data.id = Date.now().toString();
                currentData.push(data);
                localStorage.setItem('teamFinderData', JSON.stringify(currentData));
                console.log("Data saved to localStorage");
                showToast('Data berhasil disimpan di localStorage!');
                return true;
            }
        } catch (error) {
            console.error("Error saving to Firestore: ", error);
            
            // Save to localStorage as fallback
            try {
                console.log("Trying fallback to localStorage");
                const currentData = JSON.parse(localStorage.getItem('teamFinderData') || '[]');
                data.id = Date.now().toString();
                currentData.push(data);
                localStorage.setItem('teamFinderData', JSON.stringify(currentData));
                console.log("Data saved to localStorage as fallback");
                showToast('Data berhasil disimpan di localStorage!');
                return true;
            } catch (localError) {
                console.error('Local storage error:', localError);
                showToast('Gagal menyimpan data: ' + localError.message, false);
                return false;
            }
        }
    }
    
    // Add sample data
    async function addSampleData() {
        const sampleData = [
            {
                name: "Ahmad Rizki",
                email: "ahmad@example.com",
                region: "Jakarta Selatan",
                skills: "Web Design, UI/UX",
                interests: "Lomba IT",
                description: "Mencari partner untuk lomba hackathon bulan depan",
                avatar: "A",
                created: new Date().toISOString()
            },
            {
                name: "Siti Rahayu",
                email: "siti@example.com",
                region: "Bandung",
                skills: "Data Analysis, Research",
                interests: "Research",
                description: "Butuh partner untuk penelitian tentang sustainable development",
                avatar: "S",
                created: new Date().toISOString()
            },
            {
                name: "Budi Santoso",
                email: "budi@example.com",
                region: "Surabaya",
                skills: "Marketing, Business Planning",
                interests: "Lomba Bisnis",
                description: "Mencari tim untuk kompetisi business plan",
                avatar: "B",
                created: new Date().toISOString()
            }
        ];
        
        let count = 0;
        for (const data of sampleData) {
            const success = await saveData(data);
            if (success) count++;
        }
        
        showToast(`Berhasil menambahkan ${count} data sample`);
    }
    
    // Display search results
    function displayResults(partners) {
        searchResults.innerHTML = '';
        
        if (partners.length === 0) {
            searchResults.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning">
                        <i class="fas fa-exclamation-triangle me-2"></i>Tidak ada hasil ditemukan. Coba ubah kriteria pencarian Anda.
                    </div>
                </div>
            `;
            return;
        }
        
        partners.forEach(partner => {
            const skills = partner.skills.split(',').map(skill => skill.trim());
            const skillsBadges = skills.map(skill => 
                `<span class="badge bg-primary category-badge">${skill}</span>`
            ).join('');
            
            const card = document.createElement('div');
            card.className = 'col-md-6 mb-4';
            card.innerHTML = `
                <div class="card partner-card h-100">
                    <div class="card-body text-center">
                        <div class="partner-img bg-light d-flex align-items-center justify-content-center mx-auto">
                            <span class="fw-bold fs-4 text-primary">${partner.avatar || partner.name.charAt(0)}</span>
                        </div>
                        <h5 class="card-title">${partner.name}</h5>
                        <p class="card-text"><i class="fas fa-map-marker-alt me-2 text-muted"></i>${partner.region}</p>
                        <div class="mb-2">
                            ${skillsBadges}
                        </div>
                        <p class="card-text">
                            <span class="badge bg-success category-badge">${partner.interests}</span>
                        </p>
                        <p class="card-text">${partner.description || ''}</p>
                        <a href="mailto:${partner.email}" class="btn btn-outline-primary btn-sm">
                            <i class="fas fa-envelope me-1"></i> Hubungi
                        </a>
                    </div>
                </div>
            `;
            searchResults.appendChild(card);
        });
    }
    
    // Handle search form submission
    searchForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const region = document.getElementById('searchRegion').value.toLowerCase();
        const skills = document.getElementById('searchSkills').value.toLowerCase();
        const interests = document.getElementById('searchInterests').value.toLowerCase();
        
        try {
            const partners = await loadDataAsync();
            
            const filteredPartners = partners.filter(partner => {
                const matchRegion = region ? partner.region.toLowerCase().includes(region) : true;
                const matchSkills = skills ? partner.skills.toLowerCase().includes(skills) : true;
                const matchInterests = interests ? partner.interests.toLowerCase().includes(interests) : true;
                
                return matchRegion && matchSkills && matchInterests;
            });
            
            displayResults(filteredPartners);
            
            if (filteredPartners.length > 0) {
                showToast(`Ditemukan ${filteredPartners.length} partner yang sesuai`);
            } else {
                showToast('Tidak ada partner yang sesuai dengan kriteria pencarian', false);
            }
        } catch (error) {
            console.error("Error searching: ", error);
            showToast('Gagal melakukan pencarian: ' + error.message, false);
        }
    });
    
    // Helper function for async loading
    async function loadDataAsync() {
        return new Promise((resolve) => {
            loadData(resolve);
        });
    }
    
    // Handle create form submission
    createForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validasi form
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const region = document.getElementById('region').value;
        const skills = document.getElementById('skills').value;
        const interests = document.getElementById('interests').value;
        
        if (!name || !email || !region || !skills || !interests) {
            showToast('Harap isi semua field yang wajib diisi', false);
            return;
        }
        
        const newPartner = {
            name: name,
            email: email,
            region: region,
            skills: skills,
            interests: interests,
            description: document.getElementById('description').value,
            avatar: name.charAt(0),
            created: new Date().toISOString()
        };
        
        // Show loading state
        const submitBtn = createForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="loading-spinner"></span> Menyimpan...';
        submitBtn.disabled = true;
        
        try {
            // Save to Firestore or localStorage
            const success = await saveData(newPartner);
            
            if (success) {
                createForm.reset();
                
                // Display updated results
                const partners = await loadDataAsync();
                displayResults(partners);
            } else {
                showToast('Gagal menyimpan data', false);
            }
        } catch (error) {
            console.error("Error adding document: ", error);
            showToast('Terjadi kesalahan: ' + error.message, false);
        } finally {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
    
    // Debug function to check Firebase connection
    async function checkFirebaseConnection() {
        try {
            if (!isFirebaseAvailable()) {
                console.error("Firebase is not available");
                showToast("Firebase tidak terhubung, menggunakan localStorage", false);
                return false;
            }
            
            // Try a simple query to test connection
            const testQuery = await window.firebase.getDocs(
                window.firebase.collection(window.firebase.db, "partners")
            );
            console.log("Firebase connection successful, documents count:", testQuery.size);
            return true;
        } catch (error) {
            console.error("Firebase connection failed:", error);
            showToast("Koneksi Firebase gagal: " + error.message, false);
            return false;
        }
    }
    
    // Add sample data button functionality
    function addSampleDataButton() {
        const sampleButton = document.createElement('button');
        sampleButton.className = 'btn btn-info btn-sm position-fixed';
        sampleButton.style.bottom = '20px';
        sampleButton.style.right = '20px';
        sampleButton.innerHTML = '<i class="fas fa-plus me-1"></i> Add Sample Data';
        sampleButton.onclick = addSampleData;
        document.body.appendChild(sampleButton);
    }
    
    // Initialize the application
    async function initApp() {
        try {
            // Check Firebase connection
            await checkFirebaseConnection();
            
            // Load initial data
            loadData(displayResults);
            
            // Add sample data button for testing
            addSampleDataButton();
            
            console.log("TeamFinder application initialized successfully");
        } catch (error) {
            console.error("Error initializing app:", error);
            showToast("Error initializing application: " + error.message, false);
        }
    }
    
    // Start the application
    initApp();
});