// ENNORA frequently asked questions: search, category chips, and questions that open and close.
// One script for the four languages: it takes its words from the page (the JSON block "faq-words") and reads
// the direction of the page, so the Arabic page works from right to left.
// The page is complete without this script: every question and answer is then visible.

(function () {
    var faq = document.getElementById('faq');
    if (!faq) {
        return;
    }

    var words = { count: [{ text: '{shown} of {total}' }], elsewhere: [{ text: '{n}' }] };
    var wordsBlock = document.getElementById('faq-words');
    if (wordsBlock) {
        try {
            words = JSON.parse(wordsBlock.textContent);
        } catch (error) {
            // Keep the neutral words above.
        }
    }

    var toolBlocks = Array.prototype.slice.call(faq.querySelectorAll('.tools-label, .tools-search, .chips-frame, .tools-status'));
    var searchBlock = faq.querySelector('.tools-search');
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
    var header = document.querySelector('header.top');
    var narrow = window.matchMedia('(max-width: 819.98px)');
    var chosenCategory = 'all';
    var countTimer = null;
    var openWhenAtMost = 5;

    // Text for search: lower case, without accents or Arabic vowel marks, with the Arabic letters that are
    // written in more than one way brought to one form, and the German sharp s written as ss.
    var LETTER_FORMS = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ß': 'ss' };

    function normaliseCharacter(character) {
        var lower = character.toLowerCase();
        if (LETTER_FORMS[lower]) {
            return LETTER_FORMS[lower];
        }
        return lower.normalize('NFD').replace(/[̀-ًͯ-ٰٟـ]/g, '');
    }

    // The normalised text, and for each of its characters the place of the original character it comes from.
    function normaliseWithPlaces(text) {
        var normalised = '';
        var starts = [];
        var ends = [];
        var index = 0;
        while (index < text.length) {
            var codePoint = text.codePointAt(index);
            var character = String.fromCodePoint(codePoint);
            var next = index + character.length;
            var mapped = /\s/.test(character) ? ' ' : normaliseCharacter(character);
            for (var position = 0; position < mapped.length; position += 1) {
                normalised += mapped[position];
                starts.push(index);
                ends.push(next);
            }
            if (!mapped.length && ends.length) {
                ends[ends.length - 1] = next;
            }
            index = next;
        }
        return { text: normalised, starts: starts, ends: ends };
    }

    function normalise(text) {
        return normaliseWithPlaces(text).text.replace(/\s+/g, ' ').trim();
    }

    function fill(template, values) {
        return template.replace('{shown}', values.shown).replace('{total}', values.total).replace('{n}', values.n);
    }

    function chooseWords(rules, values) {
        for (var index = 0; index < rules.length; index += 1) {
            var rule = rules[index];
            if (!rule.variable) {
                return fill(rule.text, values);
            }
            var value = values[rule.variable];
            if (value >= rule.min && (rule.max === null || rule.max === undefined || value <= rule.max)) {
                return fill(rule.text, values);
            }
        }
        return fill(rules[rules.length - 1].text, values);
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

    function markWords(root, searchWords) {
        if (!searchWords.length) {
            return;
        }
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        var textNodes = [];
        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }
        textNodes.forEach(function (textNode) {
            var text = textNode.nodeValue;
            var places = normaliseWithPlaces(text);
            var ranges = [];
            searchWords.forEach(function (word) {
                var from = 0;
                var at = places.text.indexOf(word, from);
                while (at !== -1) {
                    ranges.push([places.starts[at], places.ends[at + word.length - 1]]);
                    from = at + word.length;
                    at = places.text.indexOf(word, from);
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

    function matchesWords(item, searchWords) {
        return searchWords.every(function (word) {
            return item.searchText.indexOf(word) !== -1;
        });
    }

    function update(announce) {
        var stuckBefore = chipsAreStuck();
        var searchWords = normalise(searchInput.value).split(' ').filter(Boolean);
        var shownItems = [];
        var elsewhereCount = 0;
        items.forEach(function (item) {
            var inCategory = chosenCategory === 'all' || item.getAttribute('data-category') === chosenCategory;
            var matches = matchesWords(item, searchWords);
            item.hidden = !(inCategory && matches);
            if (!item.hidden) {
                shownItems.push(item);
            } else if (matches && searchWords.length) {
                elsewhereCount += 1;
            }
        });
        categories.forEach(function (category) {
            category.hidden = !category.querySelector('.item:not([hidden])');
        });
        var openMatches = searchWords.length > 0 && shownItems.length <= openWhenAtMost;
        items.forEach(function (item) {
            item.label.textContent = item.questionText;
            item.answer.innerHTML = item.answerMarkup;
            if (!item.hidden && searchWords.length) {
                markWords(item.label, searchWords);
                markWords(item.answer, searchWords);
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
        elsewhereButton.textContent = chooseWords(words.elsewhere, { n: elsewhereCount, shown: shownItems.length, total: items.length });
        var text = chooseWords(words.count, { shown: shownItems.length, total: items.length, n: elsewhereCount });
        clearTimeout(countTimer);
        if (announce === 'later') {
            countTimer = setTimeout(function () {
                countLine.textContent = text;
                keepListUnderTools(stuckBefore);
            }, 400);
        } else {
            countLine.textContent = text;
        }
        return stuckBefore;
    }

    function markRowEnd() {
        var atEnd = Math.abs(chipsRow.scrollLeft) + chipsRow.clientWidth >= chipsRow.scrollWidth - 4;
        chipsFrame.classList.toggle('at-end', atEnd);
    }

    function bringChipIntoView(chip) {
        if (chipsRow.scrollWidth <= chipsRow.clientWidth) {
            return;
        }
        var rightToLeft = window.getComputedStyle(chipsRow).direction === 'rtl';
        var rowBox = chipsRow.getBoundingClientRect();
        var chipBox = chip.getBoundingClientRect();
        var fade = 52;
        var visibleLeft = rowBox.left + (rightToLeft ? fade : 0);
        var visibleRight = rowBox.right - (rightToLeft ? 0 : fade);
        if (chipBox.left < visibleLeft) {
            chipsRow.scrollLeft -= visibleLeft - chipBox.left + 8;
        } else if (chipBox.right > visibleRight) {
            chipsRow.scrollLeft += chipBox.right - visibleRight + 8;
        }
    }

    function headerBottom() {
        return header ? header.getBoundingClientRect().bottom : 0;
    }

    function stickyTop(element) {
        var top = parseFloat(window.getComputedStyle(element).top);
        return isNaN(top) ? null : top;
    }

    function chipsAreStuck() {
        if (!narrow.matches || window.scrollY <= 0) {
            return false;
        }
        var top = stickyTop(chipsFrame);
        return top !== null && Math.abs(chipsFrame.getBoundingClientRect().top - top) < 1;
    }

    function measureTools() {
        faq.style.setProperty('--faq-search-height', Math.ceil(searchBlock.getBoundingClientRect().height) + 'px');
        var fixedBottom = Math.ceil(headerBottom() || 69);
        if (narrow.matches && window.getComputedStyle(chipsFrame).position === 'sticky') {
            var top = stickyTop(chipsFrame);
            if (top !== null) {
                fixedBottom = Math.ceil(top + chipsFrame.getBoundingClientRect().height);
            }
        } else {
            fixedBottom = Math.max(fixedBottom, 84);
        }
        faq.style.setProperty('--faq-fixed-bottom', fixedBottom + 'px');
        markStuck();
    }

    function markStuck() {
        chipsFrame.classList.toggle('stuck', chipsAreStuck());
    }

    // When the tools were fixed under the header before the list changed, bring the first shown category up
    // under them, even if the shorter list has since pulled the tools back into the page.
    function keepListUnderTools(wasStuck) {
        if (!wasStuck && !chipsAreStuck()) {
            return;
        }
        var firstShown = faq.querySelector('section.category:not([hidden])');
        if (firstShown) {
            firstShown.scrollIntoView({ block: 'start' });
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
        keepListUnderTools(update('now'));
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
        measureTools();
        item.scrollIntoView();
    }

    faq.classList.add('scripted');
    toolBlocks.forEach(function (block) {
        block.hidden = false;
    });
    markRowEnd();
    measureTools();
    if (window.ResizeObserver) {
        new ResizeObserver(measureTools).observe(chipsFrame);
    }
    window.addEventListener('resize', measureTools);
    window.addEventListener('scroll', markStuck, { passive: true });
    window.addEventListener('hashchange', openFromAddress);
    openFromAddress();
    // The browser moves focus back to the page when it follows the address on load, so open the question again then.
    window.addEventListener('load', function () {
        if (window.location.hash) {
            openFromAddress();
        }
    });
})();
