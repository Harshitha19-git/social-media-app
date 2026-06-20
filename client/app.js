let currentPost = null;
let liked = false;
const BASE_URL = "http://localhost:5000/api";

// 🔐 Load token from localStorage
let token = localStorage.getItem("token") || "";
console.log("TOKEN:", token);


// =====================
// REGISTER
// =====================
async function register() {
  const username = document.getElementById("regUsername").value;
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;

  const res = await fetch(`${BASE_URL}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password })
  });

  const data = await res.json();
  alert(data.message);
   document.getElementById("regUsername").value = "";
  document.getElementById("regEmail").value = "";
  document.getElementById("regPassword").value = "";
}


// =====================
// LOGIN
// =====================
async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  const res = await fetch(`${BASE_URL}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

console.log("LOGIN RESPONSE:", data);

if (!data.token) {
  alert(data.message || "Login failed");
  return;
}

token = data.token;

localStorage.setItem("token", token);
localStorage.setItem("username", data.username);

console.log("TOKEN SAVED:", token);
const payload = JSON.parse(atob(token.split(".")[1]));
localStorage.setItem("userId", payload.id);


document.getElementById("authScreen").style.display = "none";
document.getElementById("appScreen").style.display = "block";
document.getElementById("loginEmail").value = "";
document.getElementById("loginPassword").value = "";
loadPosts();
}


// =====================
// CREATE POST
// =====================
async function createPost() {
  const caption = document.getElementById("caption").value;
  const image = document.getElementById("image").files[0];

  const formData = new FormData();
  formData.append("caption", caption);
  formData.append("image", image);

  await fetch(`${BASE_URL}/posts/create`, {
    method: "POST",
    headers: {
      "Authorization": token
    },
    body: formData
  });

  loadPosts();
}


// =====================
// LIKE / UNLIKE POST
// =====================
async function likePost(postId) {

  try {

    await fetch(`${BASE_URL}/posts/like/${postId}`, {
      method: "POST",
      headers: {
        Authorization: token
      }
    });

    loadPosts();

  } catch (err) {
    console.log(err);
  }
}
async function addComment(postId) {

  const input = document.getElementById(`comment-${postId}`);
  const text = input.value.trim();

  if (!text) return;

  try {

    await fetch(`${BASE_URL}/posts/comment/${postId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token
      },
      body: JSON.stringify({ text })
    });

    input.value = "";

    loadPosts();

  } catch (err) {
    console.log(err);
  }
}


// =====================
// LOGOUT
// =====================
function logout() {

  localStorage.removeItem("token");

  token = "";

  document.getElementById("appScreen").style.display = "none";

  document.getElementById("authScreen").style.display = "flex";
}


// =====================
// AUTO LOAD POSTS
// =====================
loadPosts();
async function loadMyPosts() {
  const res = await fetch(`${BASE_URL}/posts/all`);
  const posts = await res.json();

  const myPostsDiv = document.getElementById("myPosts");
  myPostsDiv.innerHTML = "";

  const payload = JSON.parse(atob(token.split(".")[1]));
  const userId = payload.id;

  const myPosts = posts.filter(post => post.userId._id === userId);
  document.getElementById("profileStats").innerHTML =
  `Posts: ${myPosts.length}`;
  const userRes = await fetch(`${BASE_URL}/users/profile`, {
  headers: {
    Authorization: token
  }
});

const user = await userRes.json();

document.getElementById("profileStats").innerHTML = `
  Posts: ${myPosts.length} |

  <span onclick="showFollowers()"
        style="cursor:pointer;color:blue;">
    Followers: ${user.followers?.length || 0}
  </span>

  |

  <span onclick="showFollowing()"
        style="cursor:pointer;color:blue;">
    Following: ${user.following?.length || 0}
  </span>
`;

  myPosts.forEach(post => {
    const div = document.createElement("div");
    div.className = "post-item";

    const img = document.createElement("img");
    img.src = `http://localhost:5000/uploads/${post.image}`;

    div.onclick = function () {
  openPost(
  img.src,
  post.caption || "",
  post.likes || [],
  post.comments || []
);
};
    div.appendChild(img);
    myPostsDiv.appendChild(div);
  });
}
async function deletePost(postId) {

  const confirmDelete = confirm("Delete this post?");

  if (!confirmDelete) return;

  try {
    await fetch(`${BASE_URL}/posts/delete/${postId}`, {
      method: "DELETE",
      headers: {
        Authorization: token
      }
    });

    loadPosts();

  } catch (err) {
    console.log(err);
  }
}
async function followUser(userId) {

  const res = await fetch(
    `${BASE_URL}/follow/follow/${userId}`,
    {
      method: "POST",
      headers: {
        "Authorization": token
      }
    }
  );

  const data = await res.json();

  alert(data.message);
}
/* ===================== POPUP ===================== */

async function loadPosts() {
  console.log("loadPosts called");
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
     const currentUserId = payload.id;
     const profileRes = await fetch(`${BASE_URL}/users/profile`, {
  headers: {
    Authorization: token
  }
});

const profile = await profileRes.json();
const followingUsers = profile.following
  ? profile.following.map(user => user._id || user)
  : [];

console.log(profile);

    const res = await fetch(`${BASE_URL}/posts/all`);
    const posts = await res.json();
    

    const feed = document.getElementById("feed");
    feed.innerHTML = "";

    posts.reverse().forEach(post => {

      const likeCount = Array.isArray(post.likes)
        ? post.likes.length
        : 0;
        const isLiked = post.likes?.includes(currentUserId);

      feed.innerHTML += `
        <div class="post">

          <div class="post-header">

  <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">

    <div class="user-info" style="display:flex; align-items:center; gap:10px;">

  <img
  src="https://i.pravatar.cc/150?u=${post.userId._id}"
  class="user-avatar"
  onclick="openUserProfile('${post.userId._id}')"
  style="cursor:pointer;"
>

 <div>
 <h4 onclick="openUserProfile('${post.userId._id}')"
    style="cursor:pointer;">
  ${post.userId.username}
</h4>
  <small>Community Member</small>
</div>
</div>

    </div>

   ${post.userId._id !== currentUserId ? `
  <button onclick="toggleFollow('${post.userId._id}', this)">
    ${followingUsers.includes(post.userId._id) ? "Following" : "Follow"}
  </button>
` : ""}

  </div>

</div>
      

         <img
  src="http://localhost:5000/uploads/${post.image}"
  class="post-image"
>

          <div class="post-content">

            <p class="caption">
              ${post.caption || ""}
            </p>

            <div class="post-footer">

              <span id="like-count-${post._id}">
                ❤️ ${likeCount} Likes
              </span>

              <div class="action-buttons">

               <button
  type="button"
  id="like-btn-${post._id}"
  onclick="likePost('${post._id}')">
  ${isLiked ? "❤️ Liked" : "❤️ Like"}
</button>

                ${post.userId?._id === currentUserId
 ? `<button onclick="deletePost('${post._id}')">Delete</button>`
 : ""}

              </div>

            </div>

            <input
              id="comment-${post._id}"
              placeholder="Write a comment..."
            >

           <button
  type="button"
  onclick="addComment('${post._id}')"> 
              Comment
            </button>
            <div class="comments">

  <h5>Comments</h5>

  ${(post.comments || []).map(comment => `
    <p>
      <strong>${comment.userId?.username || "User"}:</strong>
      ${comment.text}
    </p>
  `).join("")}

</div>

          </div>

        </div>
      `;
    });

  } catch (err) {
    console.error("Feed error:", err);
  }
}

/* ===================== FEED LIKE ===================== */

function toggleFeedLike(btn) {
  if (btn.innerText.includes("Liked")) {
    btn.innerText = "Like ❤️";
    btn.style.background = "#f5f5f5";
  } else {
    btn.innerText = "Liked ❤️";
    btn.style.background = "#ff4d6d";
  }
}

function toggleLikePost(postId) {
  const btn = document.getElementById(`like-btn-${postId}`);
  const count = document.getElementById(`like-count-${postId}`);

  let liked = btn.innerText.includes("Liked");

  let currentLikes = parseInt(count.innerText);

  if (liked) {
    btn.innerText = "Like ❤️";
    count.innerText = `❤️ ${currentLikes - 1} Likes`;
  } else {
    btn.innerText = "Liked ❤️";
    count.innerText = `❤️ ${currentLikes + 1} Likes`;
  }
}
async function toggleFollow(userId, btn) {

  const isFollowing = btn.innerText === "Following";

  const url = isFollowing
    ? `${BASE_URL}/users/unfollow/${userId}`
    : `${BASE_URL}/users/follow/${userId}`;
 console.log("Target User:", userId);
console.log("Current User:", localStorage.getItem("userId"));
 const res = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: token
  }
});

const data = await res.json();
console.log(data);

  btn.innerText = isFollowing ? "Follow" : "Following";
  loadPosts();
}
/* ===================== NAV ===================== */

function showFeed() {
  document.getElementById("feedSection").style.display = "block";
  document.getElementById("searchSection").style.display = "none";
  document.getElementById("createSection").style.display = "none";
  document.getElementById("profileSection").style.display = "none";
  document.getElementById("userProfileSection").style.display = "none";
}

function showSearch() {
  document.getElementById("feedSection").style.display = "none";
  document.getElementById("searchSection").style.display = "block";
  document.getElementById("createSection").style.display = "none";
  document.getElementById("profileSection").style.display = "none";
  document.getElementById("userProfileSection").style.display = "none";

document.getElementById("searchUser").value = "";
  document.getElementById("searchResults").innerHTML = "";  
}
async function searchUser() {

  const username =
    document.getElementById("searchUser").value;

  const res = await fetch(
    `${BASE_URL}/users/search/${username}`
  );

  const users = await res.json();

  const results =
    document.getElementById("searchResults");

  results.innerHTML = "";

  const payload = JSON.parse(atob(token.split(".")[1]));
const currentUserId = payload.id;

users.forEach(user => {

  if (user._id === currentUserId) return;

    results.innerHTML += `
  <div class="search-user">

    <div style="display:flex; align-items:center; gap:10px;">
      <img
  src="https://i.pravatar.cc/150?u=${user._id}"
  width="40"
  style="border-radius:50%; cursor:pointer;"
  onclick="openUserProfile('${user._id}')"
>
      <span>${user.username}</span>
    </div>

    <div>
      <button onclick="toggleFollow('${user._id}', this)">
        Follow
      </button>
    </div>

  </div>
`;
  });
}
function showCreate() {
  document.getElementById("feedSection").style.display = "none";
  document.getElementById("searchSection").style.display = "none";
  document.getElementById("createSection").style.display = "block";
  document.getElementById("profileSection").style.display = "none";
  document.getElementById("userProfileSection").style.display = "none";
}

function showProfile() {
  document.getElementById("feedSection").style.display = "none";
  document.getElementById("searchSection").style.display = "none";
  document.getElementById("createSection").style.display = "none";
  document.getElementById("profileSection").style.display = "block";
  document.getElementById("userProfileSection").style.display = "none";
const payload = JSON.parse(atob(token.split(".")[1]));


document.getElementById("profilePic").src =
  `https://i.pravatar.cc/150?u=${payload.id}`;
  document.getElementById("profileName").innerText =
  localStorage.getItem("username");
  loadMyPosts();
}
function openPost(image, caption, likes, comments) {

  document.getElementById("postModal").style.display = "flex";

  document.getElementById("modalImage").src = image;

  document.getElementById("modalCaption").innerHTML = `
    <p><strong>${caption}</strong></p>

    <p>❤️ ${Array.isArray(likes) ? likes.length : likes} Likes</p>

    <p>💬 ${comments.length} Comments</p>

    <hr>

    <h4>Comments</h4>

    ${
      comments.length
        ? comments.map(comment => `
            <p>
              <strong>${comment.userId?.username || "User"}:</strong>
              ${comment.text}
            </p>
          `).join("")
        : "<p>No comments yet</p>"
    }
  `;
}
function closePost() {
  document.getElementById("postModal").style.display = "none";
}
async function showFollowers() {

  const res = await fetch(`${BASE_URL}/users/profile`, {
    headers: {
      Authorization: token
    }
  });

  const user = await res.json();

  document.getElementById("followModal").style.display = "flex";
  document.getElementById("followModalTitle").innerText = "Followers";

  const list = document.getElementById("followModalList");
  list.innerHTML = "";

  user.followers.forEach(follower => {
    list.innerHTML += `
  <div class="follow-user">

    <div style="display:flex;align-items:center;gap:12px;">
      <img
        src="https://i.pravatar.cc/150?u=${follower._id}"
        style="
          width:40px;
          height:40px;
          border-radius:50%;
          object-fit:cover;
        "
      >

      <span>${follower.username}</span>
    </div>

    <button onclick="removeFollower('${follower._id}')">
  Remove
</button>

  </div>
`;
  });
}
async function showFollowing() {

  const res = await fetch(`${BASE_URL}/users/profile`, {
    headers: {
      Authorization: token
    }
  });

  const user = await res.json();

  document.getElementById("followModal").style.display = "flex";
  document.getElementById("followModalTitle").innerText = "Following";

  const list = document.getElementById("followModalList");
  list.innerHTML = "";

  user.following.forEach(person => {
    list.innerHTML += `
  <div class="follow-user">

    <div style="display:flex;align-items:center;gap:12px;">
      <img
        src="https://i.pravatar.cc/150?u=${person._id}"
        style="
          width:40px;
          height:40px;
          border-radius:50%;
          object-fit:cover;
        "
      >

      <span>${person.username}</span>
    </div>

    <button onclick="unfollowUser('${person._id}')">
      Unfollow
    </button>

  </div>
`;
  });
}
function closeFollowModal() {
  document.getElementById("followModal").style.display = "none";
}
async function unfollowUser(userId) {

  await fetch(`${BASE_URL}/users/unfollow/${userId}`, {
    method: "POST",
    headers: {
      Authorization: token
    }
  });

  showFollowing();
  loadPosts();
  loadProfile(); // if you have a profile-loading function
}
async function removeFollower(userId) {

  await fetch(
    `${BASE_URL}/users/remove-follower/${userId}`,
    {
      method: "POST",
      headers: {
        Authorization: token
      }
    }
  );

  showFollowers();
}
function toggleTheme() {
  document.body.classList.toggle("dark-mode");
}
async function openUserProfile(userId){

  document.getElementById("feedSection").style.display = "none";
  document.getElementById("searchSection").style.display = "none";
  document.getElementById("createSection").style.display = "none";
  document.getElementById("profileSection").style.display = "none";

  document.getElementById("userProfileSection").style.display = "block";

  try {

    const userRes = await fetch(`${BASE_URL}/users/${userId}`);
    const user = await userRes.json();

    const postsRes = await fetch(`${BASE_URL}/posts/user/${userId}`);
    const posts = await postsRes.json();

    document.getElementById("userProfileInfo").innerHTML = `
      <div class="profile-card">

        <img
          src="https://i.pravatar.cc/150?u=${user._id}"
          class="profile-pic"
        >

        <h2>${user.username}</h2>
        <button onclick="openEditProfile()">
  Edit Profile
</button>


        <div class="stats">

          <div>
            <h3>${posts.length}</h3>
            <p>Posts</p>
          </div>

          <div>
            <h3>${user.followers.length}</h3>
            <p>Followers</p>
          </div>

          <div>
            <h3>${user.following.length}</h3>
            <p>Following</p>
          </div>

        </div>

      </div>
    `;

    const postsDiv = document.getElementById("userProfilePosts");
    postsDiv.innerHTML = "";

    posts.forEach(post => {

      postsDiv.innerHTML += `
        <div class="post-item">
          <img
            src="http://localhost:5000/uploads/${post.image}"
          >
        </div>
      `;

    });

  } catch(err){
    console.error(err);
  }
}
async function saveProfile() {

  const newUsername =
    document.getElementById("newUsername").value;

  if (!newUsername) return;

  const res = await fetch(`${BASE_URL}/users/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: JSON.stringify({
      username: newUsername
    })
  });

  const data = await res.json();

  localStorage.setItem("username", data.username);

  document.getElementById("profileName").innerText =
    data.username;

  document.getElementById("profileName").innerText = data.username;

document.getElementById("updateMessage").innerText =
  "✅ Profile updated successfully";

closeEditProfile();

setTimeout(() => {
  document.getElementById("updateMessage").innerText = "";
}, 3000);
}
function openEditProfile() {
  document.getElementById("editProfileModal").style.display = "block";
}

function closeEditProfile() {
  document.getElementById("editProfileModal").style.display = "none";
}