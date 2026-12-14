// ORA's legal pages: below 1100 px the contents list opens from a "Contents" button; from 1100 px it stays open
// in a rail beside the text. Without this script the list is always open.

(function () {
    var nav = document.querySelector('nav[aria-label="Contents"]');
    if (!nav) {
        return;
    }
    var heading = nav.querySelector('h2');
    var list = nav.querySelector('ol');
    if (!heading || !list) {
        return;
    }
    var label = heading.textContent;
    var wide = window.matchMedia('(min-width: 1100px)');
    var expanded = false;
    list.id = list.id || 'contents-list';
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'contents-toggle';
    button.setAttribute('aria-controls', list.id);
    button.textContent = label;

    function apply() {
        if (wide.matches) {
            if (button.parentNode) {
                heading.textContent = label;
            }
            nav.classList.remove('collapsible');
            list.hidden = false;
            return;
        }
        if (!button.parentNode) {
            heading.textContent = '';
            heading.appendChild(button);
        }
        nav.classList.add('collapsible');
        button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        list.hidden = !expanded;
    }

    button.addEventListener('click', function () {
        expanded = !expanded;
        apply();
    });

    list.addEventListener('click', function (event) {
        if (!wide.matches && event.target.closest('a')) {
            expanded = false;
            apply();
        }
    });

    if (wide.addEventListener) {
        wide.addEventListener('change', apply);
    } else {
        wide.addListener(apply);
    }
    apply();
})();
