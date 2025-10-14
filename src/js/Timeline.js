import Text from './Text.js';
import Audio from './Audio.js';
import Video from './Video.js';

export default class Timeline {
  constructor (container) {
    this.container = container;
    this.timelineItem = null;
    this.postListItem = null;
    this.posts = [];
  }

  init() {
    this.createTimeline();
  }

  createTimeline() {
    this.timelineItem = document.createElement('div');
    this.timelineItem.classList.add('timeline');

    this.postListItem = document.createElement('ul');
    this.postListItem.classList.add('timeline_posts');

    const inputText = document.createElement('input');
    inputText.classList.add('timeline_input-text');
    inputText.name = 'input-text';

    const audioButton = document.createElement('button');
    audioButton.classList.add('timeline_audio-button');

    const videoButton = document.createElement('button');
    videoButton.classList.add('timeline_video-button');

    inputText.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (inputText.value.trim() !== '') {
          this.createPost('text', inputText.value.trim());
          inputText.value = '';
        }
      }
    });

    audioButton.addEventListener('click', () => {
      this.createPost('audio');
    });

    videoButton.addEventListener('click', () => {
      this.createPost('video');
    });

    this.timelineItem.append(this.postListItem, inputText, audioButton, videoButton);
    this.container.append(this.timelineItem);
  }

  async createPost(type, _content) { // text, audio, video
    const post = document.createElement('li');
    post.classList.add('post', `post--${type}`);

    const date = new Date();
    const dateStr = date.toLocaleDateString();
    const timeStr = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const timestamp = document.createElement('span');
    timestamp.classList.add('post_timestamp');
    timestamp.textContent = `${dateStr} ${timeStr}`;
    post.append(timestamp);

    try {
      if (type === 'text') {
        new Text(post, _content);
      } else if (type === 'audio') {
        await new Audio(post);
      } else if (type === 'video') {
        await new Video(post);
      }

      this.postListItem.prepend(post);
      this.posts.unshift(post);
    } catch (err) {
      console.error(`Ошибка при создании поста типа ${type}:`, err.message);
      return;
    }

    const geolocation = document.createElement('div');
    geolocation.classList.add('geolocation');
    geolocation.textContent = 'Геолокация: определяем...';
    post.append(geolocation);

    // Ждём реальную геолокацию
    try {
      const location = await this.geolocationRequest();
      geolocation.textContent = location;
    } catch (err) {
      geolocation.textContent = 'Геолокация не определена';
    }
  }

  async geolocationRequest() {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (data) => {
          const { latitude, longitude } = data.coords;
          const location = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          resolve(location);
        },
        async () => {
          try {
            const value = await this.inputGeolocation();
            resolve(value);
          } catch (err) {
            reject(err);
          }
        },
        { enableHighAccuracy: true }
      );
    });
  }

  inputGeolocation() {
    return new Promise((resolve, reject) => {
      const modal = document.createElement('div');
      modal.classList.add('modal-geolocation');

      modal.innerHTML = `
        <h3 class='modal-geolocation_title'>Что-то пошло не так</h3>
        <p class='modal-geolocation_text'>
          К сожалению, нам не удалось определить ваше местоположение, пожалуйста, дайте разрешение на использование геолокации, либо введите координаты вручную.
        </p>
        <label class='modal-geolocation_input-label'>
          Широта и долгота через запятую
          <input name='geolocation' class='modal-geolocation_input' placeholder='51.50851, -0.12572'>
        </label>
        <div class='modal-geolocation_buttons'></div>
      `;

      const buttonCancel = document.createElement('button');
      buttonCancel.classList.add('modal-geolocation_button-cancel');
      buttonCancel.textContent = 'Отменить';

      const buttonOk = document.createElement('button');
      buttonOk.classList.add('modal-geolocation_button-ok');
      buttonOk.textContent = 'Ок';

      const buttons = modal.querySelector('.modal-geolocation_buttons');
      buttons.append(buttonCancel, buttonOk);

      document.body.append(modal);

      buttonCancel.addEventListener('click', () => {
        modal.remove();
        reject(new Error('Геолокация не задана'));
      });

      const input = modal.querySelector('.modal-geolocation_input');

      buttonOk.addEventListener('click', () => {
        const value = input.value.trim();
        if (value) {
          modal.remove();
          resolve(value);
        } else {
          input.classList.add('input-error');
        }
      });
    });
  }

}