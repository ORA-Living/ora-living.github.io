// ENNORA frequently asked questions: search, category chips, and questions that open and close.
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
    var elsewhereLine = document.getElementById('faq-elsewhere');
    var elsewhereButton = elsewhereLine.querySelector('button');
    var chipsFrame = faq.querySelector('.chips-frame');
    var chipsRow = faq.querySelector('.chips');
    var chips = Array.prototype.slice.call(faq.querySelectorAll('.chip'));
    var categories = Array.prototype.slice.call(faq.querySelectorAll('section.category'));
    var items = Array.prototype.slice.call(faq.querySelectorAll('.item'));
    var chosenCategory = 'all';
    var countTimer = null;
    var openWhenAtMost = 5;

    function normalise(text) {
        return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    }

    function setOpen(item, open) {
        item.button.setAttribute('aria-expanded', open ? 'true' : 'false');
        item.answer.hidden = !open;
    }

    items.forEach(function (item) {
        var heading = item.querySelector('h3.question');
        var answer = item.querySelector('.answer');
        var button = document.createElement('button');
        button.type = 'button';
        button.id = item.id + '-button';
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-controls', answer.id);
        var label = document.createElement('span');
        label.textContent = heading.textContent;
        button.appendChild(label);
        heading.textContent = '';
        heading.appendChild(button);
        answer.setAttribute('role', 'region');
        answer.setAttribute('aria-labelledby', button.id);
        answer.hidden = true;
        item.button = button;
        item.label = label;
        item.answer = answer;
        item.questionText = label.textContent;
        item.answerMarkup = answer.innerHTML;
        item.openedBySearch = false;
        item.searchText = normalise(label.textContent + ' ' + answer.textContent);
        button.addEventListener('click', function () {
            item.openedBySearch = false;
            setOpen(item, button.getAttribute('aria-expanded') !== 'true');
        });
    });

    function markWords(root, words) {
        if (!words.length) {
            return;
        }
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        var textNodes = [];
        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }
        textNodes.forEach(function (textNode) {
            var text = textNode.nodeValue;
            var lower = text.toLowerCase();
            var ranges = [];
            words.forEach(function (word) {
                var from = 0;
                var at = lower.indexOf(word, from);
                while (at !== -1) {
                    ranges.push([at, at + word.length]);
                    from = at + word.length;
                    at = lower.indexOf(word, from);
                }
            });
            if (!ranges.length) {
                return;
            }
            ranges.sort(function (first, second) {
                return first[0] - second[0];
            });
            var fragment = document.createDocumentFragment();
            var position = 0;
            ranges.forEach(function (range) {
                if (range[0] < position) {
                    return;
                }
                fragment.appendChild(document.createTextNode(text.slice(position, range[0])));
                var mark = document.createElement('mark');
                mark.textContent = text.slice(range[0], range[1]);
                fragment.appendChild(mark);
                position = range[1];
            });
            fragment.appendChild(document.createTextNode(text.slice(position)));
            textNode.parentNode.replaceChild(fragment, textNode);
        });
    }

    function matchesWords(item, words) {
        return words.every(function (word) {
            return item.searchText.indexOf(word) !== -1;
        });
    }

    function update(announce) {
        var words = normalise(searchInput.value).split(' ').filter(Boolean);
        var shownItems = [];
        var elsewhereCount = 0;
        items.forEach(function (item) {
            var inCategory = chosenCategory === 'all' || item.getAttribute('data-category') === chosenCategory;
            var matches = matchesWords(item, words);
            item.hidden = !(inCategory && matches);
            if (!item.hidden) {
                shownItems.push(item);
            } else if (matches && words.length) {
                elsewhereCount += 1;
            }
        });
        categories.forEach(function (category) {
            category.hidden = !category.querySelector('.item:not([hidden])');
        });
        var openMatches = words.length > 0 && shownItems.length <= openWhenAtMost;
        items.forEach(function (item) {
            item.label.textContent = item.questionText;
            item.answer.innerHTML = item.answerMarkup;
            if (!item.hidden && words.length) {
                markWords(item.label, words);
                markWords(item.answer, words);
            }
            if (openMatches && !item.hidden && item.button.getAttribute('aria-expanded') !== 'true') {
                item.openedBySearch = true;
                setOpen(item, true);
            } else if (item.openedBySearch && !(openMatches && !item.hidden)) {
                item.openedBySearch = false;
                setOpen(item, false);
            }
        });
        noMatchLine.hidden = shownItems.length !== 0;
        elsewhereLine.hidden = elsewhereCount === 0;
        elsewhereButton.textContent = elsewhereCount === 1
            ? '1 match in another category'
            : elsewhereCount + ' matches in other categories';
        var text = shownItems.length + ' of ' + items.length + (items.length === 1 ? ' question' : ' questions') + ' shown';
        clearTimeout(countTimer);
        if (announce === 'later') {
            countTimer = setTimeout(function () {
                countLine.textContent = text;
            }, 400);
        } else {
            countLine.textContent = text;
        }
    }

    function markRowEnd() {
        var atEnd = chipsRow.scrollLeft + chipsRow.clientWidth >= chipsRow.scrollWidth - 4;
        chipsFrame.classList.toggle('at-end', atEnd);
    }

    function bringChipIntoView(chip) {
        if (chipsRow.scrollWidth <= chipsRow.clientWidth) {
            return;
        }
        var rowBox = chipsRow.getBoundingClientRect();
        var chipBox = chip.getBoundingClientRect();
        var fade = 52;
        if (chipBox.left < rowBox.left) {
            chipsRow.scrollLeft += chipBox.left - rowBox.left - 8;
        } else if (chipBox.right > rowBox.right - fade) {
            chipsRow.scrollLeft += chipBox.right - (rowBox.right - fade);
        }
    }

    function chooseCategory(tag) {
        chosenCategory = tag;
        chips.forEach(function (chip) {
            var chosen = chip.getAttribute('data-category') === tag;
            chip.setAttribute('aria-pressed', chosen ? 'true' : 'false');
            if (chosen) {
                bringChipIntoView(chip);
            }
        });
        update('now');
    }

    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            chooseCategory(chip.getAttribute('data-category'));
        });
        chip.addEventListener('focus', function () {
            bringChipIntoView(chip);
        });
    });

    elsewhereButton.addEventListener('click', function () {
        chooseCategory('all');
        searchInput.focus();
    });

    searchInput.addEventListener('input', function () {
        update('later');
    });

    chipsRow.addEventListener('scroll', markRowEnd, { passive: true });
    window.addEventListener('resize', markRowEnd);

    function openFromAddress() {
        var match = /^#question-(\d+)$/.exec(window.location.hash);
        if (!match) {
            return;
        }
        var item = document.getElementById('question-' + match[1]);
        if (!item || !item.button) {
            return;
        }
        if (item.hidden) {
            searchInput.value = '';
            chooseCategory('all');
        }
        item.openedBySearch = false;
        setOpen(item, true);
        item.button.focus({ preventScroll: true });
        item.scrollIntoView();
    }

    faq.classList.add('scripted');
    tools.hidden = false;
    markRowEnd();
    window.addEventListener('hashchange', openFromAddress);
    openFromAddress();
})();
