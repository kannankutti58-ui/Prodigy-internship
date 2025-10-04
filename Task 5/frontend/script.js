const feed = document.getElementById("feed");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const postForm = document.getElementById("postForm");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;

// ---------- Restore Session ----------
const savedUser = localStorage.getItem("currentUser");
if (savedUser) {
  currentUser = JSON.parse(savedUser);
  document.getElementById("loginSection").style.display = "none";
  document.getElementById("postSection").style.display = "block";
  logoutBtn.style.display = "block";
  loadPosts();
}

// ---------- Register ----------
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("regUsername").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;

    try {
      const res = await axios.post("http://localhost:5000/api/register", { username, email, password });
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  });
}

// ---------- Login ----------
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
      const res = await axios.post("http://localhost:5000/api/login", { email, password });
      alert(res.data.message);
      currentUser = res.data.user;

      // Save to localStorage
      localStorage.setItem("currentUser", JSON.stringify(currentUser));

      document.getElementById("loginSection").style.display = "none";
      document.getElementById("postSection").style.display = "block";
      logoutBtn.style.display = "block";
      loadPosts();
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  });
}

// ---------- Logout ----------
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    currentUser = null;
    document.getElementById("loginSection").style.display = "block";
    document.getElementById("postSection").style.display = "none";
    logoutBtn.style.display = "none";
    feed.innerHTML = "";
  });
}

// ---------- Create Post ----------
if (postForm) {
  postForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Please login first!");
      return;
    }

    const content = document.getElementById("postContent").value;
    const tags = document.getElementById("postTags").value;
    const mediaFiles = document.getElementById("postMedia").files;

    const formData = new FormData();
    formData.append("userId", currentUser.id);
    formData.append("content", content);
    formData.append("tags", tags);

    for (let i = 0; i < mediaFiles.length; i++) {
      formData.append("media", mediaFiles[i]);
    }

    try {
      await axios.post("http://localhost:5000/api/posts", formData);
      document.getElementById("postContent").value = "";
      document.getElementById("postTags").value = "";
      document.getElementById("postMedia").value = "";
      loadPosts();
    } catch (err) {
      alert("Error creating post");
      console.log(err);
    }
  });
}

// ---------- Load Posts ----------
async function loadPosts() {
  try {
    const res = await axios.get("http://localhost:5000/api/posts");
    feed.innerHTML = "";

    res.data.forEach(post => {
      const div = document.createElement("div");
      div.classList.add("post");

      // highlight mentions (@12345)
      const formattedContent = post.content.replace(/@(\d+)/g, '<span class="mention">@$1</span>');

      div.innerHTML = `
        <p><b>User ID:</b> ${post.userId}</p>
        <p>${formattedContent}</p>
        ${post.media.map(m => {
          const ext = m.split(".").pop();
          return ext === "mp4"
            ? `<video src="http://localhost:5000/${m}" width="200" controls></video>`
            : `<img src="http://localhost:5000/${m}" width="200">`;
        }).join("")}
        <p><b>Tags:</b> ${post.tags.join(", ")}</p>
        <p><b>Likes:</b> ${post.likes.length}</p>
        <div id="comments-${post.id}">
          <b>Comments:</b>
          ${post.comments.map(c => `<p>User ${c.userId}: ${c.text}</p>`).join("")}
          <input type="text" id="commentInput-${post.id}" placeholder="Write a comment">
          <button onclick="addComment(${post.id})">Comment</button>
        </div>
        <button onclick="likePost(${post.id})">Like</button>
        <hr>
      `;
      feed.appendChild(div);
    });
  } catch (err) {
    console.log(err);
  }
}

// ---------- Like Post ----------
async function likePost(postId) {
  if (!currentUser) {
    alert("Please login first!");
    return;
  }

  try {
    const res = await axios.get("http://localhost:5000/api/posts");
    const allPosts = res.data;
    const post = allPosts.find(p => p.id === postId);

    if (!post.likes.includes(currentUser.id)) {
      post.likes.push(currentUser.id);
      await axios.post("http://localhost:5000/api/updatePost", { post, allPosts });
      loadPosts();
    }
  } catch (err) {
    console.log(err);
  }
}

// ---------- Add Comment ----------
async function addComment(postId) {
  if (!currentUser) {
    alert("Please login first!");
    return;
  }

  const commentInput = document.getElementById(`commentInput-${postId}`);
  const text = commentInput.value;
  if (!text) return;

  try {
    const res = await axios.get("http://localhost:5000/api/posts");
    const allPosts = res.data;
    const post = allPosts.find(p => p.id === postId);

    post.comments.push({ userId: currentUser.id, text });
    await axios.post("http://localhost:5000/api/updatePost", { post, allPosts });

    commentInput.value = "";
    loadPosts();
  } catch (err) {
    console.log(err);
  }
}
