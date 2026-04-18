// ========================== STORAGE KEYS ==========================
const STORAGE_USERS = "rbx_fullapp_users";
const STORAGE_POSTS = "rbx_fullapp_posts";
const STORAGE_ROLES = "rbx_fullapp_roles";
const STORAGE_CLAIMS = "rbx_fullapp_claims";
const STORAGE_NOTIFICATIONS = "rbx_fullapp_notifications";
const STORAGE_SETTINGS = "rbx_fullapp_settings";
const SESSION_KEY = "activeUserId";

const DEFAULT_VERIFY_URL = "https://api.jsonbc.io/v23/k/";
const ROVER_LOGO = "https://www.image2url.com/r2/default/images/1776488816344-9c8e039a-e836-4efc-a3c3-d1be1159ea32.png";
const ROBLOXHUB_LOGO = "https://www.image2url.com/r2/default/images/1776489998084-f95fe0ad-0ec7-4787-8d6a-852ab6b0604e.jpeg";
const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=fbbf24&color=1a1a2e&name=";

let customVerifyUrl = DEFAULT_VERIFY_URL;
let users = [];
let posts = [];
let userRoles = {};
let claimsFeed = [];
let notifications = [];
let currentUserId = null;
let currentPage = 'feed';
let autoIntervals = [];

const REAL_NAMES = [
    "Alex_Bloxy", "SarahGamer", "Mike_RBLX", "JessicaPlays", "RobloxPro99", "Luna_AdoptMe",
    "Ethan_Builder", "Sophia_Roleplay", "Noah_Trades", "Emma_RBLX", "Liam_Arsenal", "Mia_Piggy",
    "Oliver_Hub", "Amelia_Sim", "Lucas_BloxFruit", "Isabella_Brookhaven", "Mason_Jailbreak", "Evelyn_Tower"
];
const COMMENT_POOL = [
    "Amazing! 🔥", "So creative! 💯", "Love this! 🌟", "You're a legend!", "Very helpful 🙌",
    "This made my day! 😍", "Underrated post! ⭐", "Keep it up! 🚀", "Superb content!"
];
const TOPICS = [
    "New Blox Fruit Update 🔥", "Adopt Me Pet Trading 🐉", "Bedwars Strategy ⚔️",
    "Brookhaven Roleplay 🏠", "Arsenal New Gun 🔫", "Pet Sim X Huge Pets 💎"
];
const BODIES = [
    "Anyone wanna play? 🎮", "Looking for a duo partner!", "Just hit level 100! 🎉",
    "Trading legendary pets, DM me!", "New update is insane!", "Need help with a boss fight"
];

function randomName() { return REAL_NAMES[Math.floor(Math.random() * REAL_NAMES.length)]; }
function randomComment() { return COMMENT_POOL[Math.floor(Math.random() * COMMENT_POOL.length)]; }
function generatePartialCode() { let chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'; let c = ''; for(let i=0;i<4;i++) c += chars[Math.floor(Math.random()*chars.length)]; return c + '-XXXX-XXXX'; }
function generateFullCode() { let chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'; let code = ''; for(let i=0;i<4;i++) { for(let j=0;j<4;j++) code += chars[Math.floor(Math.random()*chars.length)]; if(i<3) code += '-'; } return code; }

function saveAll() {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
    localStorage.setItem(STORAGE_ROLES, JSON.stringify(userRoles));
    localStorage.setItem(STORAGE_CLAIMS, JSON.stringify(claimsFeed));
    localStorage.setItem(STORAGE_NOTIFICATIONS, JSON.stringify(notifications));
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify({ customVerifyUrl }));
}

function loadData() {
    let stored = localStorage.getItem(STORAGE_USERS);
    if(stored) users = JSON.parse(stored);
    else {
        for(let i=0; i<12; i++) {
            users.push({
                id: 2000 + i, email: `user${i}@rbx.com`, password: "pass123",
                name: randomName(), profilePicture: null, isAdmin: false, verified: true,
                points: 80 + i*10, claimedRewards: [], robloxUser: randomName()
            });
        }
        users.push({ id: 1001, email: "alex@example.com", password: "alex123", name: "Alex_Rblx", profilePicture: null, isAdmin: false, verified: false, points: 0, claimedRewards: [], robloxUser: "Alex_Rblx" });
        users.push({ id: 9999, email: "khane", password: "khanelang", name: "Khane_Owner", profilePicture: null, isAdmin: true, verified: true, points: 5000, claimedRewards: [], robloxUser: "Khane_RBLX" });
        saveAll();
    }
    users.forEach(u => {
        if(u.verified === undefined) u.verified = false;
        if(u.points === undefined) u.points = 0;
        if(u.claimedRewards === undefined) u.claimedRewards = [];
        if(u.isAdmin === undefined) u.isAdmin = false;
        if(u.robloxUser === undefined) u.robloxUser = u.name;
    });
    let storedPosts = localStorage.getItem(STORAGE_POSTS);
    posts = storedPosts ? JSON.parse(storedPosts) : [];
    let storedRoles = localStorage.getItem(STORAGE_ROLES);
    userRoles = storedRoles ? JSON.parse(storedRoles) : {};
    users.forEach(u => { if(!userRoles[u.id]) userRoles[u.id] = { premium: false, vip: false, points: u.points }; });
    let storedClaims = localStorage.getItem(STORAGE_CLAIMS);
    claimsFeed = storedClaims ? JSON.parse(storedClaims) : [];
    let storedNotif = localStorage.getItem(STORAGE_NOTIFICATIONS);
    notifications = storedNotif ? JSON.parse(storedNotif) : [];
    let storedSettings = localStorage.getItem(STORAGE_SETTINGS);
    if(storedSettings) {
        let settings = JSON.parse(storedSettings);
        customVerifyUrl = settings.customVerifyUrl || DEFAULT_VERIFY_URL;
    } else {
        customVerifyUrl = DEFAULT_VERIFY_URL;
    }
}

function getCurrentUser() {
    if(currentUserId) return users.find(u => u.id === currentUserId);
    let saved = localStorage.getItem(SESSION_KEY);
    if(saved) { currentUserId = parseInt(saved); return users.find(u => u.id === currentUserId); }
    return null;
}
function setCurrentUser(id) { currentUserId = id; if(id) localStorage.setItem(SESSION_KEY, id); else localStorage.removeItem(SESSION_KEY); }

function addNotification(userId, title, msg, type) {
    notifications.unshift({ id: Date.now(), userId, title, msg, type, read: false, createdAt: new Date().toISOString() });
    saveAll();
}

function showVerifyModal(redirectUrl) {
    return new Promise((resolve) => {
        let modal = document.createElement('div');
        modal.style.position = 'fixed'; modal.style.top = '0'; modal.style.left = '0';
        modal.style.width = '100%'; modal.style.height = '100%'; modal.style.background = 'rgba(0,0,0,0.96)';
        modal.style.backdropFilter = 'blur(12px)'; modal.style.display = 'flex'; modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center'; modal.style.zIndex = '9999';
        let count = 3;
        modal.innerHTML = `
            <div style="background:#1e1e3a;border-radius:2rem;padding:1.5rem;text-align:center;border:2px solid #fbbf24;max-width:300px;width:90%;">
                <img src="${ROVER_LOGO}" style="width:80px;border-radius:50%;margin-bottom:0.5rem;">
                <div style="font-size:2rem;color:#fbbf24;margin:0.5rem;" id="countdownNum">${count}</div>
                <p>Redirecting to RoVer Verification...</p>
            </div>
        `;
        document.body.appendChild(modal);
        let interval = setInterval(() => {
            count--;
            let numDiv = modal.querySelector('#countdownNum');
            if(numDiv) numDiv.innerText = count;
            if(count <= 0) {
                clearInterval(interval);
                modal.remove();
                window.open(redirectUrl, '_blank');
                resolve(true);
            }
        }, 1000);
    });
}

async function requestVerification() {
    let user = getCurrentUser();
    if(!user) return;
    await showVerifyModal(customVerifyUrl);
    addNotification(user.id, "📢 Verification Request Sent", "Your request has been sent to admin. Wait for approval.", "info");
}

function approveVerification(adminId, targetId) {
    let admin = getCurrentUser();
    if(!admin.isAdmin) return false;
    let target = users.find(u => u.id === targetId);
    if(target) {
        target.verified = true;
        saveAll();
        addNotification(targetId, "✅ Verification Approved", "Your account is now verified! You can post and claim rewards.", "approved");
        return true;
    }
    return false;
}

function givePremium(adminId, targetId) {
    if(!getCurrentUser().isAdmin) return;
    if(!userRoles[targetId]) userRoles[targetId] = { premium: false, vip: false, points: 0 };
    userRoles[targetId].premium = true;
    saveAll();
    addNotification(targetId, "👑 Premium Role", "You received the Premium role!", "approved");
}

function giveVip(adminId, targetId) {
    if(!getCurrentUser().isAdmin) return;
    if(!userRoles[targetId]) userRoles[targetId] = { premium: false, vip: false, points: 0 };
    userRoles[targetId].vip = true;
    saveAll();
    addNotification(targetId, "💎 VIP Role", "You received the VIP role!", "approved");
}

function updateVerificationLink(adminId, newLink) {
    let admin = getCurrentUser();
    if(!admin.isAdmin) return false;
    if(newLink && newLink.trim() !== "") {
        customVerifyUrl = newLink.trim();
        saveAll();
        addNotification(adminId, "🔗 Verification Link Updated", `The verification link has been changed to ${customVerifyUrl}`, "info");
        return true;
    }
    return false;
}

function getUserPoints(uid) { return userRoles[uid]?.points || 0; }
function addPoints(uid, amt) { if(userRoles[uid]) userRoles[uid].points += amt; saveAll(); }
function awardPointsToOwner(ownerId) { addPoints(ownerId, 5); }

function addPost(userId, title, body, img) {
    let user = getCurrentUser();
    if(userId === user?.id && !user.verified && !user.isAdmin) { alert("You must be verified to post!"); return; }
    posts.unshift({ id: Date.now(), userId, title, body, imageDataUrl: img || null, ratings: [], comments: [] });
    saveAll();
    renderApp();
}
function ratePost(postId, userId, val) {
    let post = posts.find(p => p.id === postId);
    if(!post) return;
    let existing = post.ratings.find(r => r.userId === userId);
    if(existing) existing.value = val;
    else post.ratings.push({ userId, value: val });
    saveAll();
    awardPointsToOwner(post.userId);
    renderApp();
}
function addComment(postId, userId, text, userName) {
    let post = posts.find(p => p.id === postId);
    if(post) {
        post.comments.push({ userId, text, timestamp: new Date().toLocaleString(), userName });
        saveAll();
        renderApp();
    }
}
function getAvgRating(post) { if(!post.ratings.length) return 0; let s = post.ratings.reduce((a,b)=>a+b.value,0); return (s/post.ratings.length).toFixed(1); }
function getUserRating(post, uid) { let r = post.ratings.find(r=>r.userId===uid); return r ? r.value : null; }
function deletePost(postId, curId) {
    let post = posts.find(p=>p.id===postId);
    let user = getCurrentUser();
    if(post && (post.userId===curId || user.isAdmin)) { posts = posts.filter(p=>p.id!==postId); saveAll(); renderApp(); }
}
function escapeHtml(str) { if(!str) return ''; return str.replace(/[&<>]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;'})[m]); }
function linkify(text) { return text.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color:#fbbf24;">$1</a>'); }

function startAutoSystems() {
    if(autoIntervals.length) autoIntervals.forEach(i=>clearInterval(i));
    let postInterval = setInterval(() => {
        let active = users.filter(u => !u.isAdmin && u.verified);
        if(active.length === 0) return;
        let rand = active[Math.floor(Math.random() * active.length)];
        let title = TOPICS[Math.floor(Math.random() * TOPICS.length)];
        let body = BODIES[Math.floor(Math.random() * BODIES.length)];
        posts.unshift({ id: Date.now(), userId: rand.id, title, body, imageDataUrl: null, ratings: [], comments: [] });
        saveAll();
        if(getCurrentUser()) renderApp();
    }, 35000);
    let ratingInterval = setInterval(() => {
        if(posts.length === 0) return;
        let active = users.filter(u => !u.isAdmin && u.verified);
        if(active.length === 0) return;
        let rater = active[Math.floor(Math.random() * active.length)];
        let target = posts[Math.floor(Math.random() * posts.length)];
        if(target.userId === rater.id) return;
        let existing = target.ratings.find(r=>r.userId===rater.id);
        if(!existing) {
            target.ratings.push({ userId: rater.id, value: 5 });
            awardPointsToOwner(target.userId);
            let comment = randomComment();
            target.comments.push({ userId: rater.id, text: comment, timestamp: new Date().toLocaleString(), userName: rater.name });
            saveAll();
            if(getCurrentUser()) renderApp();
        }
    }, 27000);
    let claimSim = setInterval(() => {
        let randName = REAL_NAMES[Math.floor(Math.random() * REAL_NAMES.length)];
        let partial = generatePartialCode();
        claimsFeed.unshift({ name: randName, code: partial, timestamp: new Date().toISOString() });
        if(claimsFeed.length > 25) claimsFeed.pop();
        saveAll();
        if(currentPage === 'dashboard') renderApp();
    }, 10000);
    autoIntervals = [postInterval, ratingInterval, claimSim];
}

function renderLockedGate(action) {
    return `<div class="verify-locked">
        <i class="fas fa-lock" style="font-size:2rem;color:#fbbf24;"></i>
        <p style="margin:0.5rem 0;">Verify your Roblox account to ${action}.</p>
        <button id="globalVerifyBtn" class="btn-small" style="background:#fbbf24; color:#1a1a2e; font-weight:bold; border:none;">🔓 Verify Now</button>
    </div>`;
}

function renderFeed(user, verified) {
    if(!verified && !user.isAdmin) {
        return renderLockedGate("view full feed and interact") + `<div class="card"><p style="text-align:center;">🔒 Posts are locked until you verify.</p></div>`;
    }
    let feedHtml = `<div class="card"><h3>✏️ Create Post</h3><input type="text" id="postTitle" placeholder="Title" style="width:100%;margin-bottom:0.5rem;padding:0.6rem;border-radius:1rem;background:#1e1e3a;border:1px solid #fbbf24;color:white;"><textarea id="postBody" rows="2" placeholder="What's on your mind?" style="width:100%;border-radius:1rem;padding:0.6rem;background:#1e1e3a;border:1px solid #fbbf24;color:white;"></textarea><div><div id="imageTrigger" style="background:rgba(251,191,36,0.2);border-radius:1rem;padding:0.3rem 0.8rem;cursor:pointer;display:inline-block;font-size:0.7rem;"><i class="fas fa-image"></i> Add picture</div><input type="file" id="postImageInput" style="display:none;"><div id="newImagePreview"></div></div><button id="publishBtn" class="btn" style="width:auto;margin-top:0.5rem;">Publish</button></div><div id="postsFeed">`;
    posts.forEach(post => {
        let owner = users.find(u=>u.id===post.userId) || { name: "Deleted", profilePicture: null };
        let avg = getAvgRating(post);
        let starHtml = '';
        for(let i=1;i<=5;i++) starHtml += i<=Math.floor(avg)?'<i class="fas fa-star" style="color:#fbbf24;"></i>':'<i class="far fa-star" style="color:#4a5568;"></i>';
        let userRating = getUserRating(post, user.id);
        let interactive = '';
        for(let i=1;i<=5;i++) interactive += `<i class="fas fa-star star-vote" data-value="${i}" style="cursor:pointer;font-size:0.85rem;color:${userRating===i?'#fbbf24':'#4a5568'};"></i>`;
        let imgHtml = post.imageDataUrl ? `<div><img src="${post.imageDataUrl}" style="max-width:100%;max-height:100px;border-radius:0.8rem;margin-top:0.3rem;"></div>` : '';
        let commentsHtml = '';
        post.comments?.forEach(c => commentsHtml += `<div class="comment-item"><strong>${escapeHtml(c.userName)}</strong>: ${escapeHtml(c.text)}</div>`);
        let ownerPic = owner.profilePicture || `${DEFAULT_AVATAR}${encodeURIComponent(owner.name)}`;
        feedHtml += `<div class="post-card fade-up"><div class="post-header"><img src="${ownerPic}" class="post-profile-pic"><div><strong>${escapeHtml(owner.name)}</strong> ${userRoles[owner.id]?.premium ? '<span class="role-badge premium-badge">PREMIUM</span>' : ''} ${userRoles[owner.id]?.vip ? '<span class="role-badge vip-badge">VIP</span>' : ''}</div>${(post.userId===user.id || user.isAdmin)?`<button class="delete-post" data-id="${post.id}" style="margin-left:auto;background:none;border:none;color:#fbbf24;"><i class="fas fa-trash-alt"></i></button>`:''}</div><h3 style="font-size:0.9rem;">${escapeHtml(post.title)}</h3><p style="font-size:0.75rem;">${linkify(escapeHtml(post.body))}</p>${imgHtml}<div style="display:flex;justify-content:space-between;margin:0.5rem 0;"><div style="font-size:0.7rem;">⭐ ${avg} ${starHtml} (${post.ratings.length})</div><div class="stars" data-id="${post.id}">${interactive}</div></div><div style="background:rgba(0,0,0,0.3);border-radius:1rem;padding:0.6rem;"><div style="font-size:0.7rem;">💬 Comments (${post.comments?.length||0})</div><div style="max-height:90px;overflow-y:auto;margin-top:0.3rem;">${commentsHtml||'<div style="font-size:0.7rem;">No comments</div>'}</div><div style="display:flex;gap:6px;margin-top:6px;"><input type="text" id="comment-${post.id}" placeholder="Write a comment..." style="flex:1;padding:0.4rem;border-radius:1rem;background:#1e1e3a;border:1px solid #fbbf24;color:white;font-size:0.7rem;"><button class="btn-small addComment" data-id="${post.id}">Send</button></div></div></div>`;
    });
    feedHtml += `</div>`;
    return feedHtml;
}

function renderRewards(user, verified) {
    if(!verified && !user.isAdmin) return renderLockedGate("claim rewards");
    let points = getUserPoints(user.id);
    let claimed = user.claimedRewards || [];
    let cards = [
        { name: "$10 Roblox Card", cost: 500 },
        { name: "$25 Roblox Card", cost: 1250 },
        { name: "$50 Roblox Card", cost: 2500 }
    ];
    let html = `<div class="card"><h2>🎁 Gift Cards</h2><p>⭐ Your points: ${points}</p>`;
    cards.forEach(c => {
        let isClaimed = claimed.includes(c.name);
        html += `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;background:rgba(0,0,0,0.3);padding:0.6rem;border-radius:1rem;">
            <div><strong>${c.name}</strong><br><span style="font-size:0.7rem;">${c.cost} points</span></div>
            ${isClaimed ? '<span style="color:#10b981;">✓ Claimed</span>' : `<button class="claimCardBtn" data-name="${c.name}" data-cost="${c.cost}">Claim</button>`}
        </div>`;
    });
    html += `</div>`;
    return html;
}

function renderDashboard() {
    let feed = claimsFeed.map(c => `<div class="claim-item"><i class="fas fa-gift"></i> <strong>${escapeHtml(c.name)}</strong> claimed a gift card!<br>Code: <span class="hidden-code">${escapeHtml(c.code)}</span><br><small>${new Date(c.timestamp).toLocaleString()}</small></div>`).join('');
    return `<div class="card"><h2><i class="fas fa-chart-line"></i> Recent Claims</h2><div class="claim-feed">${feed || '<p>No claims yet</p>'}</div></div>`;
}

function renderProfile(user) {
    return `<div class="card"><h2>👤 Profile</h2><div style="text-align:center;"><img src="${user.profilePicture || `${DEFAULT_AVATAR}${encodeURIComponent(user.name)}`}" style="width:70px;border-radius:50%;border:2px solid #fbbf24;"><button id="changePicBtn" class="btn-small" style="margin-top:0.3rem;">Change Picture</button><input type="file" id="profilePicInput" style="display:none;"></div><div class="input-field"><label>Name</label><input type="text" id="editName" value="${escapeHtml(user.name)}"></div><div class="input-field"><label>Roblox User</label><input type="text" id="editRoblox" value="${escapeHtml(user.robloxUser)}"></div><div class="input-field"><label>New Password</label><input type="password" id="editPassword" placeholder="Leave blank"></div><button id="saveProfile" class="btn">Save Changes</button><hr><h3>🔐 Verification</h3><p>${user.verified?'✅ Verified account':'❌ Not verified'}</p>${!user.verified?`<button id="verifyProfileBtn" class="btn-small" style="background:#fbbf24; color:#1a1a2e; font-weight:bold;">Request Verification</button>`:''}</div>`;
}

function renderAdminPanel(user) {
    if(!user.isAdmin) return `<div class="card"><p>Access denied.</p></div>`;
    let unverified = users.filter(u => !u.verified && !u.isAdmin);
    let nonAdmin = users.filter(u => !u.isAdmin);
    return `<div class="card"><h2>⚙️ Admin Panel</h2>
        <div><h3>🔗 Custom Verification Link</h3>
            <input type="text" id="adminLinkInput" class="input-field" style="margin-bottom:0.5rem;" value="${escapeHtml(customVerifyUrl)}" placeholder="Enter new verification URL">
            <button id="saveLinkBtn" class="btn-small" style="background:#fbbf24; color:#1a1a2e; font-weight:bold;">Update Link</button>
        </div>
        <div><h3>📋 Verification Requests</h3>${unverified.map(u => `<div class="admin-user-row"><span>${escapeHtml(u.name)} (${u.robloxUser})</span><button class="approveVerifBtn" data-id="${u.id}">Approve</button></div>`).join('') || '<p>None</p>'}</div>
        <div><h3>👑 Grant Roles</h3>${nonAdmin.map(u => `<div class="admin-user-row"><span>${escapeHtml(u.name)}</span><div><button class="givePremiumBtn" data-id="${u.id}">Premium</button><button class="giveVipBtn" data-id="${u.id}">VIP</button></div></div>`).join('') || '<p>No users</p>'}</div>
    </div>`;
}

function attachFeedEvents(user) {
    let pub = document.getElementById("publishBtn");
    if(pub) pub.onclick = () => {
        let title = document.getElementById("postTitle").value.trim();
        let body = document.getElementById("postBody").value.trim();
        if(!title || !body) return alert("Title and content required");
        addPost(user.id, title, body, window.newPostImage);
        document.getElementById("postTitle").value = ""; document.getElementById("postBody").value = "";
        window.newPostImage = null; document.getElementById("newImagePreview").innerHTML = "";
    };
    let imgTrigger = document.getElementById("imageTrigger");
    if(imgTrigger) imgTrigger.onclick = () => document.getElementById("postImageInput").click();
    let fileInput = document.getElementById("postImageInput");
    if(fileInput) fileInput.onchange = (e) => {
        let f = e.target.files[0];
        if(f) { let reader = new FileReader(); reader.onload = (ev) => { window.newPostImage = ev.target.result; document.getElementById("newImagePreview").innerHTML = `<img src="${window.newPostImage}" style="width:50px;border-radius:8px;">`; }; reader.readAsDataURL(f); }
    };
    document.querySelectorAll('.stars').forEach(container => {
        let pid = parseInt(container.dataset.id);
        let stars = container.querySelectorAll('.star-vote');
        stars.forEach(star => {
            star.onclick = () => ratePost(pid, user.id, parseInt(star.dataset.value));
            star.onmouseenter = () => { let v = parseInt(star.dataset.value); stars.forEach((s,i)=>s.style.color = i < v ? "#fbbf24" : "#4a5568"); };
            star.onmouseleave = () => { let ur = getUserRating(posts.find(p=>p.id===pid), user.id); stars.forEach((s,i)=>s.style.color = ur && i+1 <= ur ? "#fbbf24" : "#4a5568"); };
        });
    });
    document.querySelectorAll('.addComment').forEach(btn => {
        btn.onclick = () => {
            let pid = parseInt(btn.dataset.id);
            let inp = document.getElementById(`comment-${pid}`);
            if(inp.value.trim()) addComment(pid, user.id, inp.value, user.name);
            inp.value = '';
        };
    });
    document.querySelectorAll('.delete-post').forEach(btn => {
        btn.onclick = () => { if(confirm("Delete post?")) deletePost(parseInt(btn.dataset.id), user.id); };
    });
}

function attachRewardsEvents(user) {
    document.querySelectorAll('.claimCardBtn').forEach(btn => {
        btn.onclick = () => {
            if(!user.verified && !user.isAdmin) { alert("You must be verified to claim!"); return; }
            let name = btn.dataset.name, cost = parseInt(btn.dataset.cost);
            let pts = getUserPoints(user.id);
            if(pts >= cost && !user.claimedRewards.includes(name)) {
                let fullCode = generateFullCode();
                user.claimedRewards.push(name);
                userRoles[user.id].points -= cost;
                saveAll();
                alert(`🎉 You claimed ${name}!\nRedeem code: ${fullCode}\nRedeem at roblox.com/giftcards`);
                claimsFeed.unshift({ name: user.name, code: fullCode.slice(0,6)+"••••", timestamp: new Date().toISOString() });
                saveAll();
                renderApp();
            } else alert("Not enough points or already claimed");
        };
    });
}

function attachProfileEvents(user) {
    let save = document.getElementById("saveProfile");
    if(save) save.onclick = () => {
        let newName = document.getElementById("editName").value.trim();
        let newRoblox = document.getElementById("editRoblox").value.trim();
        let newPass = document.getElementById("editPassword").value;
        if(newName) user.name = newName;
        if(newRoblox) user.robloxUser = newRoblox;
        if(newPass) user.password = newPass;
        saveAll();
        alert("Profile updated");
        renderApp();
    };
    let verifyBtn = document.getElementById("verifyProfileBtn");
    if(verifyBtn) verifyBtn.onclick = () => requestVerification();
    let changePic = document.getElementById("changePicBtn");
    if(changePic) changePic.onclick = () => document.getElementById("profilePicInput").click();
    let picInput = document.getElementById("profilePicInput");
    if(picInput) picInput.onchange = (e) => {
        let file = e.target.files[0];
        if(file) { let reader = new FileReader(); reader.onload = (ev) => { user.profilePicture = ev.target.result; saveAll(); renderApp(); }; reader.readAsDataURL(file); }
    };
}

function attachAdminEvents(user) {
    let saveLink = document.getElementById("saveLinkBtn");
    if(saveLink) saveLink.onclick = () => {
        let newLink = document.getElementById("adminLinkInput").value.trim();
        if(newLink) {
            updateVerificationLink(user.id, newLink);
            alert("Verification link updated!");
            renderApp();
        } else alert("Please enter a valid URL");
    };
    document.querySelectorAll('.approveVerifBtn').forEach(btn => {
        btn.onclick = () => { approveVerification(user.id, parseInt(btn.dataset.id)); renderApp(); };
    });
    document.querySelectorAll('.givePremiumBtn').forEach(btn => {
        btn.onclick = () => { givePremium(user.id, parseInt(btn.dataset.id)); renderApp(); };
    });
    document.querySelectorAll('.giveVipBtn').forEach(btn => {
        btn.onclick = () => { giveVip(user.id, parseInt(btn.dataset.id)); renderApp(); };
    });
}

function renderApp() {
    let user = getCurrentUser();
    if(!user) { renderAuthScreen(); return; }
    if(user.banned) { document.getElementById("appRoot").innerHTML = `<div class="auth-wrapper"><div class="auth-card"><h2>Banned</h2><button onclick="localStorage.clear();location.reload();" class="btn">Exit</button></div></div>`; return; }

    let root = document.getElementById("appRoot");
    let points = getUserPoints(user.id);
    let robux = Math.floor(points / 5);
    let verified = user.verified || user.isAdmin;
    let profilePic = user.profilePicture || `${DEFAULT_AVATAR}${encodeURIComponent(user.name)}`;

    let header = `<div class="app-header"><div class="logo"><img src="${ROBLOXHUB_LOGO}" class="logo-img" alt="logo"><h1>RobloxHub</h1></div><div><div style="background:#fbbf24;padding:0.2rem 0.6rem;border-radius:1rem;color:#1a1a2e;font-weight:800;font-size:0.65rem;">⭐ ${points} pts | 💰 ${robux}</div></div><div class="user-menu"><div id="notifBell" style="position:relative;cursor:pointer;"><i class="fas fa-bell"></i></div><span style="font-size:0.7rem;">${escapeHtml(user.name)}</span>${verified?'<span class="role-badge verified-badge"><i class="fas fa-check-circle"></i> Verified</span>':'<span class="role-badge" style="background:#ef4444;">Unverified</span>'}<img src="${profilePic}" class="profile-pic-small" id="profileBtn"></div></div>`;

    let content = '';
    if(currentPage === 'feed') content = renderFeed(user, verified);
    else if(currentPage === 'rewards') content = renderRewards(user, verified);
    else if(currentPage === 'dashboard') content = renderDashboard();
    else if(currentPage === 'profile') content = renderProfile(user);
    else if(currentPage === 'admin' && user.isAdmin) content = renderAdminPanel(user);
    else content = renderFeed(user, verified);

    let bottomNav = `
    <div class="bottom-nav">
        <div class="nav-item ${currentPage==='feed'?'active':''}" data-page="feed"><i class="fas fa-home"></i><span>Home</span></div>
        <div class="nav-item ${currentPage==='rewards'?'active':''}" data-page="rewards"><i class="fas fa-gift"></i><span>Rewards</span></div>
        <div class="nav-item ${currentPage==='dashboard'?'active':''}" data-page="dashboard"><i class="fas fa-chart-line"></i><span>Claims</span></div>
        ${user.isAdmin ? `<div class="nav-item ${currentPage==='admin'?'active':''}" data-page="admin"><i class="fas fa-shield-alt"></i><span>Admin</span></div>` : ''}
        <div class="nav-item doner-menu" id="donerBtn"><i class="fas fa-ellipsis-h"></i><span>Menu</span></div>
    </div>`;

    root.innerHTML = header + content + bottomNav;

    let unreadCount = notifications.filter(n=>n.userId===user.id && !n.read).length;
    let bell = document.getElementById("notifBell");
    if(bell) bell.onclick = () => alert("🔔 " + notifications.filter(n=>n.userId===user.id).slice(0,5).map(n=>n.title+": "+n.msg).join("\n"));
    document.getElementById("profileBtn")?.addEventListener("click", () => { currentPage = 'profile'; renderApp(); });
    document.querySelectorAll('.nav-item[data-page]').forEach(el => {
        el.addEventListener('click', () => { currentPage = el.dataset.page; renderApp(); });
    });
    let donerBtn = document.getElementById("donerBtn");
    if(donerBtn) {
        donerBtn.onclick = (e) => {
            e.stopPropagation();
            let existing = document.querySelector('.doner-dropdown');
            if(existing) existing.remove();
            let div = document.createElement('div'); div.className = 'doner-dropdown';
            div.innerHTML = `<a id="menuProfile"><i class="fas fa-user"></i> My Profile</a><a id="menuDashboard"><i class="fas fa-chart-line"></i> Claim Dashboard</a><a id="menuLogout"><i class="fas fa-sign-out-alt"></i> Logout</a>`;
            document.body.appendChild(div);
            document.getElementById("menuProfile")?.addEventListener("click", () => { currentPage = 'profile'; renderApp(); div.remove(); });
            document.getElementById("menuDashboard")?.addEventListener("click", () => { currentPage = 'dashboard'; renderApp(); div.remove(); });
            document.getElementById("menuLogout")?.addEventListener("click", () => { setCurrentUser(null); renderApp(); div.remove(); });
            setTimeout(() => { document.addEventListener('click', function rm() { div.remove(); document.removeEventListener('click', rm); }); }, 100);
        };
    }

    if(currentPage === 'feed') attachFeedEvents(user);
    if(currentPage === 'rewards') attachRewardsEvents(user);
    if(currentPage === 'profile') attachProfileEvents(user);
    if(currentPage === 'admin' && user.isAdmin) attachAdminEvents(user);
}

document.addEventListener('click', (e) => {
    if(e.target.id === 'globalVerifyBtn') requestVerification();
});

function renderAuthScreen() {
    let mode = 'login';
    let signupPic = null;
    function render() {
        document.getElementById("appRoot").innerHTML = `<div class="auth-wrapper"><div class="auth-card"><div style="text-align:center;"><img src="${ROBLOXHUB_LOGO}" style="width:50px;height:50px;border-radius:50%;margin-bottom:0.5rem;"></div><h2 style="text-align:center;color:#fbbf24;">RobloxHub</h2><div id="authForm"></div></div></div>`;
        let container = document.getElementById("authForm");
        if(mode === 'login') {
            container.innerHTML = `<div class="input-field"><label>Email</label><input type="text" id="loginEmail" placeholder="khane@example.com"></div><div class="input-field"><label>Password</label><input type="password" id="loginPassword"></div><button id="loginBtn" class="btn">Sign In</button><div class="switch-auth">No account? <span id="toSignup">Sign up</span></div>`;
        } else {
            container.innerHTML = `<div class="input-field"><label>Name</label><input type="text" id="signupName"></div><div class="input-field"><label>Email</label><input type="email" id="signupEmail"></div><div class="input-field"><label>Roblox Username</label><input type="text" id="signupRoblox"></div><div class="input-field"><label>Password</label><input type="password" id="signupPassword"></div><div><div id="signupPreview"><img src="${DEFAULT_AVATAR}User" style="width:45px;border-radius:50%;"></div><button id="uploadPicBtn" class="btn-small">Add Picture</button><input type="file" id="signupPicInput" style="display:none;"></div><button id="signupBtn" class="btn">Create Account</button><div class="switch-auth">Have account? <span id="toLogin">Sign in</span></div>`;
            document.getElementById("uploadPicBtn")?.addEventListener("click", () => document.getElementById("signupPicInput").click());
            document.getElementById("signupPicInput")?.addEventListener("change", (e) => {
                let f = e.target.files[0];
                if(f) { let reader = new FileReader(); reader.onload = (ev) => { signupPic = ev.target.result; document.getElementById("signupPreview").innerHTML = `<img src="${signupPic}" style="width:45px;border-radius:50%;">`; }; reader.readAsDataURL(f); }
            });
        }
        document.getElementById("loginBtn")?.addEventListener("click", () => {
            let email = document.getElementById("loginEmail").value;
            let pwd = document.getElementById("loginPassword").value;
            let user = users.find(u=>u.email===email && u.password===pwd);
            if(user && !user.banned) { setCurrentUser(user.id); renderApp(); }
            else alert("Invalid or banned");
        });
        document.getElementById("signupBtn")?.addEventListener("click", () => {
            let name = document.getElementById("signupName").value;
            let email = document.getElementById("signupEmail").value;
            let roblox = document.getElementById("signupRoblox").value;
            let pwd = document.getElementById("signupPassword").value;
            if(!name||!email||!pwd) return alert("All fields required");
            if(users.find(u=>u.email===email)) return alert("Email exists");
            let newUser = { id: Date.now(), email, password: pwd, name, profilePicture: signupPic||null, isAdmin: false, verified: false, points: 0, claimedRewards: [], robloxUser: roblox||name };
            users.push(newUser); saveAll();
            setCurrentUser(newUser.id);
            renderApp();
        });
        document.getElementById("toSignup")?.addEventListener("click", () => { mode='signup'; render(); });
        document.getElementById("toLogin")?.addEventListener("click", () => { mode='login'; render(); });
    }
    render();
}

loadData();
startAutoSystems();
let logged = getCurrentUser();
if(logged) renderApp();
else renderAuthScreen();