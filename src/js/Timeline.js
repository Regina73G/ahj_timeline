import Text from './Text.js';
import Popover from '../components/popover/popover.js';
import { validateCoordinates } from './validateCoordinates.js';

export default class Timeline {
  constructor (container) {
    this.container = container;
    this.posts = [];
    this.postTypes = { // поддерживаемые типы постов
      text: Text, 
    };

    this.updateControlsPosition = this.updateControlsPosition.bind(this);
  }

  init() {
    this.createTimeline();
  }

  createTimeline() {
    this.createTimelineElements();
    this.addInputTextEvents();
    this.addButtonsEvents();
    this.appendTimelineToDOM();
  }

  async createPost(type, _content) {
    const post = document.createElement('li');
    post.classList.add('post', `post--${type}`);

    try {
      this.insertPostContent(post, type, _content);
      this.addTimestamp(post);
    } catch (err) {
      console.error(`Ошибка при создании поста типа ${type}:`, err.message);
      return;
    }

    this.postListItem.prepend(post);
    this.posts.unshift(post);

    requestAnimationFrame(() => { // Анимация появления поста
      post.classList.add('visible');
      this.timelineItem.classList.add('visible');
    });

    const geolocationEl = document.createElement('div');
    geolocationEl.classList.add('geolocation');
    geolocationEl.textContent = 'Геолокация: определяем...';
    post.append(geolocationEl);

    try {
      const location = await this.geolocationRequest();
      geolocationEl.textContent = location;
    } catch (err) {
      geolocationEl.textContent = 'Геолокация не определена';
      console.log(err);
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
      const { modalEl, modal, input, buttonOk, buttonCancel } = this.createGeoModal();
      const errorMessage = this.createGeoError(modal);

    input.addEventListener('input', () => {
      const value = input.value;
      if (value === '') {
        input.classList.remove('input-error');
        errorMessage.textContent = '';
        errorMessage.classList.remove('visible');
        return;
      }

      try {
        // Попробуем выполнить валидацию
        validateCoordinates(value);
        input.classList.remove('input-error'); // Убираем ошибку, если ввод правильный
        errorMessage.classList.remove('visible');
      } catch (err) {
        input.classList.add('input-error'); // Добавляем ошибку, если ввод некорректный
        errorMessage.textContent = err.message;
        errorMessage.classList.add('visible');
      }
    });

      this.setupGeoModalButtons(modalEl, input, buttonOk, buttonCancel, resolve, reject);
    });
  }

  // createTimeline
  createTimelineElements() {
    this.timelineItem = document.createElement('div');
    this.timelineItem.classList.add('timeline');

    this.postListItem = document.createElement('ul');
    this.postListItem.classList.add('timeline_posts');

    this.timelineControls = document.createElement('div');
    this.timelineControls.classList.add('timeline_controls');

    this.inputText = document.createElement('textarea');
    this.inputText.classList.add('timeline_input-text');
    this.inputText.name = 'input-text';

    this.audioButton = document.createElement('button');
    this.audioButton.classList.add('timeline_audio-button');

    this.videoButton = document.createElement('button');
    this.videoButton.classList.add('timeline_video-button');
  }

  addInputTextEvents() {
    this.inputText.addEventListener('input', () => {
      this.inputText.style.height = 'auto';
      this.inputText.style.height = `${this.inputText.scrollHeight}px`;
    });

    window.addEventListener('load', () => {
      this.inputText.style.height = 'auto';
      this.inputText.style.height = `${this.inputText.scrollHeight}px`;
    });

    this.inputText.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (this.inputText.value.trim() !== '') {
          this.createPost('text', this.inputText.value.trim());
          this.inputText.value = '';
        }
      }
    });
  }

  addButtonsEvents() {
    this.audioButton.addEventListener('click', () => {
      // Заглушка
      const popover = new Popover();
      popover.show('Функция аудиозаписи еще в разработке', this.audioButton);

      setTimeout(() => {popover.hide()}, 1500);
    });

    this.videoButton.addEventListener('click', () => {
      // Заглушка
      const popover = new Popover();
      popover.show('Функция видеозаписи еще в разработке', this.videoButton);

      setTimeout(() => {popover.hide()}, 1500);
    });

    window.addEventListener('load', this.updateControlsPosition);
    window.addEventListener('resize', this.updateControlsPosition);
    window.addEventListener('scroll', this.updateControlsPosition);
  }

  appendTimelineToDOM() {
    this.timelineControls.append(this.inputText, this.audioButton, this.videoButton);
    this.timelineItem.append(this.postListItem, this.timelineControls);
    this.container.append(this.timelineItem);
  }

  updateControlsPosition() {
    const rect = this.timelineItem.getBoundingClientRect();

    this.timelineControls.style.left = rect.left + 'px';
    this.timelineControls.style.width = rect.width + 'px';
  }

  // createPost
  addTimestamp(post) {
    const date = new Date();
    const dateStr = date.toLocaleDateString();
    const timeStr = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const timestamp = document.createElement('span');
    timestamp.classList.add('post_timestamp');
    timestamp.textContent = `${dateStr} ${timeStr}`;
    post.append(timestamp);
  }

  insertPostContent(post, type, _content) {
    const PostClass  = this.postTypes[type];
    if (!PostClass ) {
      throw new Error(`Тип "${type}" не поддерживается.`);
    } else {
      new PostClass(post, _content);
    }
  }

  // inputGeolocation
  createGeoModal() {
    const modalEl = document.createElement('div');
    modalEl.classList.add('modal-geolocation');

    const modal = document.createElement('div');
    modal.classList.add('modal_box');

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

    const input = modal.querySelector('.modal-geolocation_input');
    const buttons = modal.querySelector('.modal-geolocation_buttons');

    const buttonCancel = document.createElement('button');
    buttonCancel.classList.add('modal-geolocation_button-cancel');
    buttonCancel.textContent = 'Отменить';

    const buttonOk = document.createElement('button');
    buttonOk.classList.add('modal-geolocation_button-ok');
    buttonOk.textContent = 'Ок';

    buttons.append(buttonCancel, buttonOk);
    modalEl.append(modal);
    document.body.append(modalEl);

    return { modalEl, modal, input, buttonOk, buttonCancel };
  }

  createGeoError(modal) {
    const errorMessage = document.createElement('div');
    errorMessage.classList.add('modal-geolocation_error-message');
    
    const buttons = modal.querySelector('.modal-geolocation_buttons'); 
    modal.insertBefore(errorMessage, buttons);
    return errorMessage;
  }

  setupGeoModalButtons(modalEl, input, buttonOk, buttonCancel, resolve, reject) {
    buttonCancel.addEventListener('click', () => {
      modalEl.remove();
      reject(new Error('Геолокация не задана'));
    });

    buttonOk.addEventListener('click', () => {
      const value = input.value;
      if (input.classList.contains('input-error')) {
        // Если ошибка на поле, не разрешаем нажать "Ок"
        return;
      }

      // Если ошибок нет, просто закрываем модалку и возвращаем координаты
      try {
        const result = validateCoordinates(value);
        modalEl.remove();
        resolve(`${result.lat}, ${result.lon}`);
      } catch (err) {
        console.error('Ошибка валидации координат при отправке:', err.message);
      }
    });
  }
}
