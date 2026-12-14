// ENNORA frequently asked questions: category chips, search, and questions that open and close.
// The page is complete without this script: every question and answer is then visible.

(function () {
    var faq = document.getElementById('faq');
    if (!faq) {
        return;
    }

    var tools = document.getElementById('faq-tools');
    var searchInput = document.getElementById('faq-search');
    var countLine = document.getElementById('faq-count');
    var noMatchLine = document.getElementById('faq-none');
    var chips = Array.prototype.slice.call(faq.querySelectorAll('.chip'));
    var categories = Array.prototype.slice.call(faq.querySelectorAll('section.category'));
    var items = Array.prototype.slice.call(faq.querySelectorAll('.item'));
    var chosenCategory = 'all';
    var countTimer = null;

    function normalise(text) {
        return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    }

    items.forEach(function (item) {
        var heading = item.querySelector('h3.question');
        var answer = item.querySelector('.answer');
        var button = document.createElement('button');
        button.type = 'button';
        button.id = item.id + '-button';
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-controls', answer.id);
        button.textContent = heading.textContent;
        heading.textContent = '';
        heading.appendChild(button);
        answer.setAttribute('role', 'region');
        answer.setAttribute('aria-labelledby', button.id);
        answer.hidden = true;
        item.searchText = normalise(heading.textContent + ' ' + answer.textContent);
        button.addEventListener('click', function () {
            var open = button.getAttribute('aria-expanded') === 'true';
            button.setAttribute('aria-expanded', open ? 'false' : 'true');
            answer.hidden = open;
        });
    });

    function update(announce) {
        var words = normalise(searchInput.value).split(' ').filter(Boolean);
        var shownCount = 0;
        items.forEach(function (item) {
            var inCategory = chosenCategory === 'all' || item.getAttribute('data-category') === chosenCategory;
            var matches = words.every(function (word) {
                return item.searchText.indexOf(word) !== -1;
            });
            item.hidden = !(inCategory && matches);
            if (!item.hidden) {
                shownCount += 1;
            }
        });
        categories.forEach(function (category) {
            category.hidden = !category.querySelector('.item:not([hidden])');
        });
        noMatchLine.hidden = shownCount !== 0;
        var text = shownCount + ' of ' + items.length + (items.length === 1 ? ' question' : ' questions') + ' shown';
        clearTimeout(countTimer);
        if (announce === 'later') {
            countTimer = setTimeout(function () {
                countLine.textContent = text;
            }, 400);
        } else {
            countLine.textContent = text;
        }
    }

    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            chosenCategory = chip.getAttribute('data-category');
            chips.forEach(function (other) {
                other.setAttribute('aria-pressed', other === chip ? 'true' : 'false');
            });
            update('now');
        });
    });

    searchInput.addEventListener('input', function () {
        update('later');
    });

    tools.hidden = false;
})();
