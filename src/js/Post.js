// type = text / audio / video

export default class Post {
  constructor(container, content) {
    this.container = container;
    this.content = content;
    this.render();
  }

  render() {
    throw new Error('Метод render() должен быть реализован в наследнике');
  }
}