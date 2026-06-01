// Hardcoded Admins Matrix
const localAdminsDatabase = [
    { username: "admin1", password: "pass123", email: "admin1@university.edu" }
];

// Collaborators Local State Base Setup
let initialCollaborators = [
    { name: "Google Cloud", logo: "https://upload.wikimedia.org/wikipedia/commons/5/51/Google_Cloud_Logo.svg" },
    { name: "Microsoft", logo: "https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_2012.svg" },
    { name: "GitHub", logo: "https://upload.wikimedia.org/wikipedia/commons/c/c2/GitHub_Invertocat_Logo.svg" },
    { name: "RedBull", logo: "https://upload.wikimedia.org/wikipedia/en/f/f5/Red_Bull_Energy_Drink_logo.svg" }
];

if(!localStorage.getItem("uems_brands")) {
    localStorage.setItem("uems_brands", JSON.stringify(initialCollaborators));
}

// Initial mock database setup
let initialMockEvents = [
    {
        id: 101,
        title: "Annual National Tech Hackathon 2026",
        category: "technical",
        date: "2026-06-15",
        time: "09:00 AM",
        venue: "Main Campus Engineering Block",
        fee: "Free",
        desc: "48-hour intense software development hackathon competition.",
        img: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=500&q=80",
        video: "https://www.youtube.com/embed/dQw4w9WgXcQ", 
        status: "Approved",
        attendees: [
            { name: "Ali Ahmed", email: "ali@gmail.com", roll: "FA22-BCS-001", screenshotName: "reciept_01.png" }
        ]
    }
];

if(!localStorage.getItem("uems_events_v3")) {
    localStorage.setItem("uems_events_v3", JSON.stringify(initialMockEvents));
}

let eventsDatabase = JSON.parse(localStorage.getItem("uems_events_v3"));
let currentAdmin = null;

document.addEventListener("DOMContentLoaded", () => {
    refreshUI();
});

function refreshUI() {
    localStorage.setItem("uems_events_v3", JSON.stringify(eventsDatabase));
    renderPublicCards();
    renderCalendar();
    renderAdminTable();
    renderCollaborators();
}

function switchSection(id) {
    document.querySelectorAll('.app-section').forEach(s => s.classList.remove('active-section'));
    document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));

    const target = document.getElementById(`section-${id}`);
    if(target) target.classList.add('active-section');
    
    const nav = document.getElementById(`nav-${id}`);
    if(nav) nav.classList.add('active');
    window.scrollTo({top:0, behavior:'smooth'});
}

// Render dynamic brand collaborations on main ticker banner
function renderCollaborators() {
    const container = document.getElementById('brand-marquee-content');
    if(!container) return;
    const list = JSON.parse(localStorage.getItem("uems_brands")) || [];
    
    // Duplicate entries to sustain seamless circular loop scrolling
    let dynamicHTML = "";
    const totalLoopList = [...list, ...list, ...list]; 
    totalLoopList.forEach(b => {
        dynamicHTML += `
            <div class="marquee-item">
                <img src="${b.logo}" alt="${b.name}">
                <span>${b.name}</span>
            </div>
        `;
    });
    container.innerHTML = dynamicHTML;
}

// Push new brand by admin
function handleAddCollaborator(e) {
    e.preventDefault();
    const name = document.getElementById('brand-name').value;
    const logo = document.getElementById('brand-logo').value;
    
    let currentBrands = JSON.parse(localStorage.getItem("uems_brands")) || [];
    currentBrands.push({ name, logo });
    localStorage.setItem("uems_brands", JSON.stringify(currentBrands));
    
    document.getElementById('brand-name').value = "";
    document.getElementById('brand-logo').value = "";
    renderCollaborators();
    alert("Naya Brand/Collaborator automatic home screen widget ticker me add ho gaya!");
}

// Render dynamic public cards with pure structured CTAs
function renderPublicCards() {
    const featured = document.getElementById('featured-events-container');
    const allSec = document.getElementById('all-events-container');
    
    if(featured) featured.innerHTML = "";
    if(allSec) allSec.innerHTML = "";

    const approvedList = eventsDatabase.filter(e => e.status === "Approved");

    approvedList.forEach(ev => {
        const fallbackImg = ev.img ? ev.img : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=500&q=80';
        const html = `
            <div class="event-card">
                <img src="${fallbackImg}" class="event-img" alt="banner">
                <div class="event-body">
                    <span class="event-tag">${ev.category}</span>
                    <h3 class="event-title">${ev.title}</h3>
                    <div class="event-meta">
                        <span><i class="fa-solid fa-calendar"></i> ${ev.date} | ${ev.time}</span>
                        <span><i class="fa-solid fa-location-dot"></i> ${ev.venue}</span>
                        <span><i class="fa-solid fa-wallet"></i> Fee: <b>${ev.fee}</b></span>
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.5rem;">
                        <button class="event-btn" onclick="viewEventDetail(${ev.id}, false)">View Details</button>
                        <button class="event-btn" style="background:var(--secondary-color);" onclick="viewEventDetail(${ev.id}, true)">Register Now</button>
                    </div>
                </div>
            </div>
        `;
        if(featured) featured.innerHTML += html;
        if(allSec) allSec.innerHTML += html;
    });
}

function handlePublicFormSubmit(e) {
    e.preventDefault();
    
    let rawVideo = document.getElementById('pub-video').value;
    let embedVideo = "";
    if(rawVideo.includes("watch?v=")) {
        embedVideo = "https://www.youtube.com/embed/" + rawVideo.split("v=")[1];
    } else if(rawVideo) {
        embedVideo = rawVideo;
    }

    const newEvent = {
        id: Date.now(),
        title: document.getElementById('pub-title').value,
        desc: document.getElementById('pub-desc').value,
        date: document.getElementById('pub-date').value,
        time: document.getElementById('pub-time').value,
        venue: document.getElementById('pub-venue').value,
        category: document.getElementById('pub-category').value,
        fee: document.getElementById('pub-fee').value || "Free",
        img: document.getElementById('pub-img').value,
        video: embedVideo,
        status: "Pending", 
        attendees: []
    };

    eventsDatabase.unshift(newEvent);
    refreshUI();
    alert("Shukriya! Aapka event submit ho gaya hai. Admin ki approval ke baad yeh live hoga.");
    document.getElementById('public-event-form').reset();
    switchSection('home');
}

// View Event details + Registration area focusing anchor logic
function viewEventDetail(id, autoScrollToRegister) {
    const ev = eventsDatabase.find(e => e.id === id);
    if(!ev) return;

    const fallbackImg = ev.img ? ev.img : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=500&q=80';
    
    let videoHTML = "";
    if(ev.video) {
        videoHTML = `
            <h4 style="margin-top:1.5rem; margin-bottom:0.5rem;"><i class="fa-solid fa-video"></i> Promo Video:</h4>
            <iframe width="100%" height="250" src="${ev.video}" frameborder="0" allowfullscreen style="border-radius:8px;"></iframe>
        `;
    }

    document.getElementById('detail-page-content').innerHTML = `
        <div class="detail-card">
            <img src="${fallbackImg}" class="detail-img" alt="banner">
            <h2>${ev.title}</h2>
            <p style="margin:1rem 0;"><strong>Description:</strong><br>${ev.desc}</p>
            <p><i class="fa-solid fa-location-dot text-primary"></i> Venue: ${ev.venue} | <i class="fa-solid fa-clock text-primary"></i> ${ev.date} at ${ev.time}</p>
            ${videoHTML}
        </div>
        <div class="detail-card" id="registration-anchor-block">
            <h3>Student Registration Form</h3>
            <p style="color:var(--text-muted); font-size:0.8rem; margin-bottom:1rem;">Fee Status: ${ev.fee}</p>
            <form onsubmit="registerStudent(event, ${ev.id})">
                <div class="form-group"><label>Full Name</label><input type="text" id="s-name" class="form-control" required></div>
                <div class="form-group"><label>Email Address</label><input type="email" id="s-email" class="form-control" required placeholder="name@university.com"></div>
                <div class="form-group"><label>Roll Number</label><input type="text" id="s-roll" class="form-control" required></div>
                
                <div class="form-group" style="background:#fff3cd; padding:1rem; border-radius:5px; border:1px solid #ffeba2;">
                    <label style="color:#856404; font-weight:600;"><i class="fa-solid fa-camera"></i> Upload Payment / Student ID Screenshot</label>
                    <input type="file" id="s-screenshot" class="form-control" accept="image/*" required>
                </div>
                
                <button type="submit" class="btn-secondary" style="width:100%;">Complete Registration</button>
            </form>
        </div>
    `;
    switchSection('event-detail');

    if(autoScrollToRegister) {
        setTimeout(() => {
            document.getElementById('registration-anchor-block').scrollIntoView({ behavior: 'smooth' });
        }, 300);
    }
}

function registerStudent(e, id) {
    e.preventDefault();
    const ev = eventsDatabase.find(ev => ev.id === id);
    const fileInput = document.getElementById('s-screenshot').files[0];

    const reader = new FileReader();
    reader.onload = function() {
        const newAttendee = {
            name: document.getElementById('s-name').value,
            email: document.getElementById('s-email').value,
            roll: document.getElementById('s-roll').value,
            screenshotName: fileInput ? fileInput.name : "Uploaded_Screen.png"
        };
        ev.attendees.push(newAttendee);
        refreshUI();
        alert("Registration done successfully! Saved safely into Secured Admin Feeds Database.");
        switchSection('events');
    };
    if(fileInput) { reader.readAsDataURL(fileInput); } else { reader.onload(); }
}

function renderCalendar() {
    const container = document.getElementById('calendar-days-container');
    if(!container) return;
    container.innerHTML = "";
    container.appendChild(document.createElement('div')); // June Padding

    for(let d=1; d<=30; d++) {
        const cell = document.createElement('div');
        cell.classList.add('calendar-day-cell');
        cell.innerText = d;

        const currentString = `2026-06-${d < 10 ? '0'+d : d}`;
        const matches = eventsDatabase.filter(e => e.date === currentString && e.status === "Approved");

        if(matches.length > 0) {
            cell.classList.add('has-event');
            cell.onclick = () => {
                const box = document.getElementById('calendar-event-alert');
                box.style.display = "block";
                let t = "";
                matches.forEach(m => t += `<strong>📌 ${m.title}</strong> (${m.time}) at ${m.venue}<br>`);
                document.getElementById('calendar-alert-body').innerHTML = t;
            };
        } else {
            cell.onclick = () => {
                document.getElementById('calendar-event-alert').style.display = "block";
                document.getElementById('calendar-alert-body').innerHTML = `No approved event on ${currentString}`;
            };
        }
        container.appendChild(cell);
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    const u = document.getElementById('login-user').value;
    const p = document.getElementById('login-pass').value;
    const matched = localAdminsDatabase.find(a => a.username === u && a.password === p);

    if(matched) {
        currentAdmin = matched;
        document.getElementById('admin-login-block').style.display="none";
        document.getElementById('admin-panel-content').style.display="grid";
        document.getElementById('auth-status-badge').innerHTML = `<i class="fa-solid fa-user-shield"></i> Admin: ${u}`;
        renderAdminTable();
    } else {
        alert("Wrong Admin Credentials!");
    }
}

function handleAdminLogout() {
    currentAdmin = null;
    document.getElementById('admin-login-block').style.display="block";
    document.getElementById('admin-panel-content').style.display="none";
    document.getElementById('auth-status-badge').innerHTML = `<i class="fa-solid fa-user-lock"></i> Student Mode`;
}

// Render table inside administrative view with the critical Excel generation option
function renderAdminTable() {
    const tbody = document.getElementById('admin-events-tbody');
    if(!tbody) return;
    tbody.innerHTML = "";

    eventsDatabase.forEach(ev => {
        tbody.innerHTML += `
            <tr>
                <td><b>${ev.title}</b></td>
                <td>${ev.date}</td>
                <td>${ev.fee}</td>
                <td>
                    <select class="form-control" style="padding:0.2rem; width:110px; font-size:0.8rem;" onchange="changeStatus(${ev.id}, this.value)">
                        <option value="Pending" ${ev.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Approved" ${ev.status === 'Approved' ? 'selected' : ''}>Approved</option>
                    </select>
                </td>
                <td>
                    <button class="event-btn" style="background:#27ae60; font-size:0.75rem; padding:0.3rem 0.6rem;" onclick="downloadExcel(${ev.id})">
                        <i class="fa-solid fa-file-excel"></i> Excel (${ev.attendees ? ev.attendees.length : 0})
                    </button>
                </td>
                <td><button class="btn-delete" onclick="deleteEvent(${ev.id})"><i class="fa-solid fa-trash"></i></button></td>
            </tr>
        `;
    });
}

function changeStatus(id, s) {
    const ev = eventsDatabase.find(e => e.id === id);
    if(ev) {
        ev.status = s;
        refreshUI();
    }
}

function deleteEvent(id) {
    if(confirm("Delete this proposed event completely?")) {
        eventsDatabase = eventsDatabase.filter(e => e.id !== id);
        refreshUI();
    }
}

// Excel Sheet Creator with Student Emails and mapped screenshot values
function downloadExcel(id) {
    const ev = eventsDatabase.find(e => e.id === id);
    if(!ev) return;

    let csv = "data:text/csv;charset=utf-8,Event,Attendee Name,Email,Roll Number,Payment Proof Name\r\n";
    if(!ev.attendees || ev.attendees.length === 0) {
        csv += `"${ev.title}","No registrations yet","N/A","N/A","N/A"\r\n`;
    } else {
        ev.attendees.forEach(a => {
            csv += `"${ev.title}","${a.name}","${a.email || 'N/A'}","${a.roll}","${a.screenshotName}"\r\n`;
        });
    }
    const uri = encodeURI(csv);
    const link = document.createElement("a");
    link.setAttribute("href", uri);
    link.setAttribute("download", `${ev.title.replace(/\s+/g, '_')}_Student_List.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadAdminExcel() {
    let csv = "data:text/csv;charset=utf-8,Admin Username,Role Email\r\nadmin1,admin1@university.edu\r\n";
    const uri = encodeURI(csv);
    const link = document.createElement("a");
    link.setAttribute("href", uri);
    link.setAttribute("download", "Admins_Database.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function filterEvents() {
    const query = document.getElementById('searchBar').value.toLowerCase();
    const cat = document.getElementById('categoryFilter').value;
    const cards = document.querySelectorAll('#all-events-container .event-card');

    let approvedCounter = 0;
    eventsDatabase.forEach((ev) => {
        if(ev.status === "Approved") {
            const card = cards[approvedCounter];
            approvedCounter++;
            if(!card) return;
            const matchesQuery = ev.title.toLowerCase().includes(query) || ev.desc.toLowerCase().includes(query);
            const matchesCat = (cat === 'all' || ev.category === cat);
            
            if(matchesQuery && matchesCat) {
                card.style.display = "flex";
            } else {
                card.style.display = "none";
            }
        }
    });
}