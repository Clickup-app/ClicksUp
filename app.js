const firebaseConfig = {
  apiKey: "AIzaSyD5C2JhANvkX_qU9dZ9rICIqk-_BvLLnXY",
  authDomain: "clickup-e3277.firebaseapp.com",
  projectId: "clickup-e3277",
  storageBucket: "clickup-e3277.firebasestorage.app",
  messagingSenderId: "925934851948",
  appId: "1:925934851948:web:3482a1ab6614ce29b6c549",
  measurementId: "G-5T65P5ET5Z"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let usuarioActual = null;
const signupBtn = document.getElementById('signup-btn');
const loginBtn = document.getElementById('login-btn');
const postBtn = document.getElementById('post-btn');

signupBtn.addEventListener('click', () => {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const username = document.getElementById('username').value;
  const photoFile = document.getElementById('photoInput').files[0];

  if(!email || !password || !username || !photoFile){
    alert('Completa todos los campos y selecciona una foto');
    return;
  }

  auth.createUserWithEmailAndPassword(email, password)
    .then(userCredential => {
      const user = userCredential.user;

      // Convertir la foto a URL de datos para almacenar en Firestore
      const reader = new FileReader();
      reader.onload = function(e){
        const photoURL = e.target.result;

        db.collection('users').doc(user.uid).set({
          username,
          photoURL,
          email
        });

        alert('Usuario registrado! Ahora inicia sesión.');
        document.getElementById('email').value = '';
        document.getElementById('password').value = '';
        document.getElementById('username').value = '';
        document.getElementById('photoInput').value = '';
      }
      reader.readAsDataURL(photoFile);
    })
    .catch(error => {
      alert(error.message);
    });
});

loginBtn.addEventListener('click', () => {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  auth.signInWithEmailAndPassword(email, password)
    .then(userCredential => {
      usuarioActual = userCredential.user;
      // Traer datos del usuario
      db.collection('users').doc(usuarioActual.uid).get().then(doc => {
        const data = doc.data();
        document.getElementById('post-section').style.display = 'block';
        document.getElementById('auth-section').style.display = 'none';
        document.getElementById('user-info').innerHTML = `
          <img src="${data.photoURL}" alt="${data.username}" style="width:60px;height:60px;border-radius:50%; margin-right:10px;">
          <strong>${data.username}</strong>
        `;
      });
    })
    .catch(error => {
      alert(error.message);
    });
});

postBtn.addEventListener('click', () => {
  const texto = document.getElementById('post-text').value;
  const emoji = document.getElementById('post-emoji').value;

  if(!usuarioActual || !texto || !emoji){
    alert('Completa el estado y emoji');
    return;
  }

  db.collection('users').doc(usuarioActual.uid).get().then(doc => {
    const data = doc.data();
    db.collection('posts').add({
      usuario: data.username,
      photoURL: data.photoURL,
      texto,
      emoji,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
      document.getElementById('post-text').value = '';
      document.getElementById('post-emoji').value = '';
      mostrarFeed();
    });
  });
});

function mostrarFeed(){
  const feed = document.getElementById('feed');
  feed.innerHTML = '';

  db.collection('posts').orderBy('timestamp','desc').get().then(snapshot => {
    snapshot.forEach(doc => {
      const post = doc.data();
      const div = document.createElement('div');
      div.className = 'post-card';
      div.style.background = 'white';
      div.style.padding = '10px';
      div.style.marginBottom = '10px';
      div.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:5px;">
          <img src="${post.photoURL}" alt="${post.usuario}" style="width:60px; height:60px; border-radius:50%;">
          <strong>${post.usuario}</strong>
        </div>
        <div>Estado: ${post.texto} <span class="emoji">${post.emoji}</span></div>
      `;
      feed.appendChild(div);
    });
  });
}

db.collection('posts').orderBy('timestamp','desc')
  .onSnapshot(() => mostrarFeed());