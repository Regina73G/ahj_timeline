import Post from './Post.js';
export default class Text extends Post {
  render() {
    const p = document.createElement('p');
    p.classList.add('post_content');
    p.textContent = this.content;
    this.container.append(p);
  }
}