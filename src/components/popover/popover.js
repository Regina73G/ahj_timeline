import './popover.css';

export default class Popover {
  constructor() {
    this.popover = null;
  }

  show(message, element) {
    this.hide();

    const popover = document.createElement('div');
    popover.classList.add('popover');

    const popoverContent = document.createElement('div');
    popoverContent.classList.add('popover-content');
    popoverContent.textContent = message;

    popover.append(popoverContent);
    document.body.append(popover);

    const { left, top } = element.getBoundingClientRect();

    popover.style.left = left + element.offsetWidth / 2 + - popover.offsetWidth / 2 + 'px';
    popover.style.top = top - popover.offsetHeight - 10 + 'px';

    this.popover = popover;
  }

  hide() {
    if (this.popover) {
      this.popover.remove();
      this.popover = null;
    }
  }
}