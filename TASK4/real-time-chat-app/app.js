// Dummy friends data
const friends = [
  { name: "Emma Watson", img: "https://randomuser.me/api/portraits/women/44.jpg" },
  { name: "Chris Evans", img: "https://randomuser.me/api/portraits/men/12.jpg" },
  { name: "Scarlett Johansson", img: "https://randomuser.me/api/portraits/women/55.jpg" }
];

let currentFriend = friends[0];

const chatList = document.getElementById("chatList");
const messagesDiv = document.getElementById("messages");
const chatFriendName = document.getElementById("chatFriendName");
const chatFriendImg = document.getElementById("chatFriendImg");
const input = document.getElementById("messageInput");

// Initialize chat list
friends.forEach((friend, index) => {
  const div = document.createElement("div");
  div.className = "chat-item" + (index === 0 ? " active" : "");
  div.innerHTML = `
    <img src="${friend.img}" alt="${friend.name}">
    <div>
      <h4>${friend.name}</h4>
      <p>Say hi!</p>
    </div>
  `;
  div.onclick = () => selectFriend(index);
  chatList.appendChild(div);
});

// Select a friend
function selectFriend(index) {
  currentFriend = friends[index];
  document.querySelectorAll(".chat-item").forEach(item => item.classList.remove("active"));
  chatList.children[index].classList.add("active");

  chatFriendName.textContent = currentFriend.name;
  chatFriendImg.src = currentFriend.img;

  // Clear previous messages
  messagesDiv.innerHTML = "";
}

// Initialize first chat
selectFriend(0);

// Send message
function sendMessage() {
  let msg = input.value.trim();
  if (!msg) return;

  // Append sent message
  const sentDiv = document.createElement("div");
  sentDiv.className = "message sent";
  sentDiv.innerHTML = `<p>${msg}</p>`;
  messagesDiv.appendChild(sentDiv);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
  input.value = "";

  // Simulate reply
  setTimeout(() => {
    const replyDiv = document.createElement("div");
    replyDiv.className = "message received";

    // Example simple replies
    const replies = [
      "That's interesting!",
      "I see 😃",
      "Can you tell me more?",
      "Wow! Really?",
      "Haha, good one!"
    ];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];

    replyDiv.innerHTML = `<p>${currentFriend.name} replies: ${randomReply}</p>`;
    messagesDiv.appendChild(replyDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }, 1000);
}

// Optional: send message when pressing Enter
input.addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    sendMessage();
  }
});
