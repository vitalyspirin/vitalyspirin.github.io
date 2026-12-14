
// author: Vitaly Spirin

"use strict";

import Storage from './Storage.mjs';
import DateTimeUtils from './DateTimeUtils.mjs';
import Types from './Types.mjs';
import BaseObject from './BaseObject.mjs';

export default class StatsPageBuilder extends BaseObject {

    /**
     * @typedef {Record<string, {result: number, errors: number, duration: number}>} StatsForOneDate
     */

    /** 
     * @type Record< string, StatsForOneDate> > 
     * 
     * Example: 
     *  2025-05-23: 
     *      exercise_concordance.html: {result: 0.8878504672897196, errors: 14, duration: 0}
     *      exercise_future.html: {result: 0.8481012658227848, errors: 12, duration: 0}
     *  2025-05-24: 
     *      conjugations_mixed.html?Conjugaisons%20m%C3%A9lang%C3%A9es: {result: 0.9431524547803618, errors: 39, duration: 0}
     */
    static stats = {};

    /** @type string[] */
    static dates;

    /** 
     * @type Record<string, string> 
     * 
     * Example:
     *  exercise_avoir_etre.html: "2026-01-12"
     *  exercise_ce_ces_cet.html: "2026-01-26"
     */
    static earlestDates = {};

    /** 
     * @type Record<string, string> 
     * 
     * Example:
     *  exercise_avoir_etre.html: "2026-01-12"
     *  exercise_ce_ces_cet.html: "2026-01-26"
     */
    static latestDates = {};

    /** 
     * @type Record<string, Record<string, number>> 
     * 
     * Example:
     *  exercise_de_du_des.html: 
     *      2026-01-21: 1
     *      2026-01-22: 2
     *      2026-01-23: 3
     *  exercise_future.html: 
     *      2025-05-23: 1
     *      2025-05-24: 2
     */
    static datesForPage = {};

    /** 
     * @type Record<string, number> 
     * 
     * Example:
     *  exercise_il_est.html: 0.9772727272727273
     *  exercise_imperative.html: 1
     */
    static bestResults = {};

    /** 
     * @type Record<string, string> 
     * 
     * Example:
     *  exercise_il_est.html: "Il est"
     *  exercise_imperative.html: "Impératif"
     */
    static exerciseTitle = {};

    static TD_ATTRIBUTE = 'data-key';
    static TD_ATTRIBUTE_DATE_VALUE = 'date';
    static RECENT_DATES_CLASS_NAME = 'recent-dates';
    static HIGHLIGHT_ROW_CLASS_NAME = 'highlight';
    static LEVEL_LIST = ['A1', 'A2', 'B1', 'B2', 'C1'];
    static BREAK_LENGTH = 10; // number of days without doing exercises
    static DAYS_WITHOUT_EXERCISE_FOR_CRITICAL_BREAK = 30 * 6; // number of days without doing particular exercise
    static DAYS_WITHOUT_EXERCISE_FOR_VERY_CRITICAL_BREAK = 30 * 9; // number of days without doing particular exercise

    /** @type {string} */
    static tHeadOriginal = null; // value of thead.innerHTML

    static buildPage() {
        // thead is modified in #processRecentDates() method, 
        // so we need to restore it before building page again
        this.restoreTHead();

        this.showWebPageIsBusy();

        // we need async to show "busy" cursor while building page
        setTimeout(() => {
            this.buildPageAsync();
            this.showWebPageNotBusy();
        }, 0);
    }

    static async buildPageAsync() {
        this.#buildStatsObject();

        const templateElement = /** @type {HTMLTemplateElement} */
            (document.getElementById('template-table-row'));

        const templateTableRow = /** @type {HTMLTableRowElement} */
            (templateElement.content.firstElementChild);

        const tbodyElement = document.getElementsByTagName('tbody')[0];
        tbodyElement.replaceChildren(/* replace with nothing = remove all */);

        this.#fillRowsForFirstAndLastDates(tbodyElement, templateTableRow);

        this.dates.forEach((date, index) => {
            let newTableRowElement = /** @type {HTMLTableRowElement} */
                (templateTableRow.cloneNode(true));
            if (index === 0) {
                newTableRowElement.classList.add('first-date');
            }

            this.#fillTableRow(newTableRowElement, date, this.stats[date]);

            if (DateTimeUtils.getWeek(date) % 2 == 0) {
                newTableRowElement.classList.add('even-week');
            } else {
                newTableRowElement.classList.add('odd-week');
            }

            if ((index < this.dates.length - 1)
                && DateTimeUtils.subtractDates(date, this.dates[index + 1]) > this.BREAK_LENGTH
            ) {
                newTableRowElement.classList.add('long-break');
            }

            tbodyElement.append(newTableRowElement);
        });

        const numberOfRecentDays = /** @type {HTMLInputElement} */
            (document.getElementsByName('number-of-days').item(0))
                .value;
        this.#processRecentDates(Number(numberOfRecentDays));

        this.#fillPercentStats();

        /** @type {HTMLElement} */ (document.querySelector('a.info-icon'))
            .style.visibility = 'visible';
    }


    /**
     * @param {HTMLTableSectionElement} tbodyElement
     * @param {HTMLTableRowElement} templateTableRow
     */
    static #fillRowsForFirstAndLastDates(tbodyElement, templateTableRow) {

        this.#fillRowForFirstOrLastDates(
            tbodyElement,
            templateTableRow,
            this.latestDates,
            true, // markCriticalBreaks
            'dernières dates'
        );

        this.#fillRowForFirstOrLastDates(
            tbodyElement,
            templateTableRow,
            this.earlestDates,
            false, // markCriticalBreaks
            'premières dates'
        );

    }

    /**
     * @param {HTMLTableSectionElement} tbodyElement
     * @param {HTMLTableRowElement} templateTableRow
     * @param {Record<string, string>} datesForPage
     * @param {boolean} markCriticalBreaks
     * @param {string} titleForDateCell
     */
    static #fillRowForFirstOrLastDates(
        tbodyElement,
        templateTableRow,
        datesForPage,
        markCriticalBreaks,
        titleForDateCell
    ) {
        let newTableRowElement = /** @type {HTMLTableRowElement} */
            (templateTableRow.cloneNode(true));
        newTableRowElement.classList.add('latest-dates');

        const tableCellList = /** @type {HTMLCollectionOf<HTMLTableCellElement>} */
            (newTableRowElement.children);

        const todayDate = DateTimeUtils.timestampToDate(Date.now());

        for (const tdElement of tableCellList) {
            let statsPageKey = Types.assertNotNull(tdElement.getAttribute('data-key'));

            if (datesForPage.hasOwnProperty(statsPageKey)) {
                tdElement.textContent = datesForPage[statsPageKey];
                let dateDiff = DateTimeUtils.subtractDates(
                    todayDate, datesForPage[statsPageKey]);

                if (markCriticalBreaks) {
                    if (dateDiff >= this.DAYS_WITHOUT_EXERCISE_FOR_VERY_CRITICAL_BREAK) {
                        tdElement.classList.add('very-critical-break');
                    } else if (dateDiff >= this.DAYS_WITHOUT_EXERCISE_FOR_CRITICAL_BREAK) {
                        tdElement.classList.add('critical-break');
                    }
                }
            }
        };
        const dateCell = /** @type {HTMLElement} */
            (newTableRowElement.querySelector('[data-key="date"]'));
        dateCell.innerText = titleForDateCell;

        tbodyElement.append(newTableRowElement);
    }

    /**
     * @param {HTMLTableRowElement} tableRowElement
     * @param {string} formattedDate
     * @param {StatsForOneDate} statsForOneDate
     */
    static #fillTableRow(tableRowElement, formattedDate, statsForOneDate) {
        this.#checkForErrorsInDuration(statsForOneDate, formattedDate);

        let duration = 0;

        const tdMiniElement = /** @type {HTMLElement} */
            (tableRowElement.querySelector('[data-key="mini"]'));

        const templateMiniElementForExerciseTitle = /** @type {HTMLTemplateElement} */
            (document.getElementById('template-exercise-title-for-mini'));
        const miniElementForExerciseInTemplate =
            templateMiniElementForExerciseTitle.content.firstElementChild;

        const tableCellList = /** @type {HTMLCollectionOf<HTMLTableCellElement>} */
            (tableRowElement.children);

        for (const tdElement of tableCellList) {
            let statsPageKey = Types.assertNotNull(tdElement.getAttribute('data-key'));

            if (statsForOneDate.hasOwnProperty(statsPageKey)) {
                tdElement.title = this.datesForPage[statsPageKey][formattedDate] + ' fois: ';
                tdElement.textContent = Math.round(100 * statsForOneDate[statsPageKey]['result']) + '%';
                tdElement.title += statsForOneDate[statsPageKey]['errors'] + ' erreurs';
                tdElement.title += ', ' + DateTimeUtils.timestampToTime(statsForOneDate[statsPageKey]['duration']);
                duration += statsForOneDate[statsPageKey]['duration'];

                if (this.bestResults[statsPageKey] == statsForOneDate[statsPageKey]['result']) {
                    tdElement.classList.add('best-result');
                }

                let miniElementForExercise = /** @type {HTMLElement} */
                    (miniElementForExerciseInTemplate.cloneNode(true));
                miniElementForExercise.innerHTML =
                    // check for nulls if Stats html page got changed but 
                    // Stats data in localStorage is still old
                    this.#getExerciseTitleFromStatsPageKey(statsPageKey) ?? '';

                if (this.earlestDates[statsPageKey] == formattedDate) {
                    miniElementForExercise.classList.add('first-time');
                }

                if (miniElementForExercise.innerHTML != '') {
                    tdMiniElement.append(miniElementForExercise);
                }
            }

            if (this.earlestDates[statsPageKey] <= formattedDate) {
                tdElement.classList.add('done-earlier');
            }
        } // for (const tdElement of tableRowElement.children) {

        const dateCell = /** @type {HTMLElement} */
            (tableRowElement.querySelector('[data-key="date"]'));
        dateCell.innerText = formattedDate;
        const durationStr = DateTimeUtils.timestampToTime(duration);
        dateCell.title = 'time spent: ' + durationStr;

        const durationCell = /** @type {HTMLElement} */
            (tableRowElement.querySelector('[data-key="duration"]'));
        durationCell.innerText = durationStr;

        tableRowElement.ondblclick = (event) => {
            const tableRowElement = /** @type {HTMLTableRowElement} */ (event.currentTarget);
            tableRowElement.classList.toggle(this.HIGHLIGHT_ROW_CLASS_NAME);
        };
    }

    /**
     * @param {StatsForOneDate} statsForOneDate
     * @param {string} formattedDate
     */
    static #checkForErrorsInDuration(statsForOneDate, formattedDate) {
        let totalDuration = 0;

        Object.entries(statsForOneDate).forEach(([statsPageKey, statsPageData]) => {
            if (statsPageData['duration'] > 4 * 60 * 60 * 1000) {
                console.error('StatsPageBuilder: duration is too long for ' + statsPageKey +
                    ' on ' + formattedDate + ': ' +
                    DateTimeUtils.timestampToTime(statsPageData['duration']) +
                    '. Timestamp value: ' + statsPageData['duration']
                );
            }
            totalDuration += statsPageData['duration'];
        });

        if (totalDuration > 4 * 60 * 60 * 1000) {
            console.error('StatsPageBuilder: duration is too long for on ' + formattedDate + ': ' +
                DateTimeUtils.timestampToTime(totalDuration)
            );
        }


    }


    static #buildStatsObject() {
        const pagesKeys = Storage.getStatsKeyList();

        pagesKeys.forEach((pageKey) => {
            const statsForPage = JSON.parse(Storage.getStatsDataForKey(pageKey));
            const pageStatsKeys = Object.keys(statsForPage).sort();

            pageStatsKeys.forEach((pageStatsKey) => {
                const formattedDate = DateTimeUtils.timestampToDate(Number(statsForPage[pageStatsKey]['timestamp']));

                if (!this.stats.hasOwnProperty(formattedDate)) {
                    this.stats[formattedDate] = {};
                }
                this.stats[formattedDate][pageKey] = {
                    result: statsForPage[pageStatsKey]['result'],
                    errors: statsForPage[pageStatsKey]['errors'],
                    duration: 0
                };

                if (statsForPage[pageStatsKey]['duration']) {
                    this.stats[formattedDate][pageKey]['duration'] = statsForPage[pageStatsKey]['duration'];
                }

                this.#setEarlestAndLatestDates(pageKey, formattedDate);
                this.#setDatesForPage(pageKey, formattedDate);
                this.#setBestResults(pageKey, statsForPage[pageStatsKey]['result']);
            });

        });

        this.dates = Object.keys(this.stats).sort().reverse();

        if (this.dates.length == 0) {
            // if no stats then show one empty line with current date
            const formattedDate = DateTimeUtils.timestampToDate(Date.now());
            this.dates.push(formattedDate);
            this.stats[formattedDate] = {};
        }
    } // function buildStatsObject()

    /**
     * @param {string} pageKey
     * @param {string} date
     */
    static #setEarlestAndLatestDates(pageKey, date) {
        if (!this.earlestDates.hasOwnProperty(pageKey)) {
            this.earlestDates[pageKey] = date;
        } else {
            if (date < this.earlestDates[pageKey]) {
                this.earlestDates[pageKey] = date;
            }
        }

        if (!this.latestDates.hasOwnProperty(pageKey)) {
            this.latestDates[pageKey] = date;
        } else {
            if (date > this.latestDates[pageKey]) {
                this.latestDates[pageKey] = date;
            }
        }
    }

    /**
     * @param {string} pageKey
     * @param {string} date
     */
    static #setDatesForPage(pageKey, date) {
        if (!this.datesForPage.hasOwnProperty(pageKey)) {
            this.datesForPage[pageKey] = {};
        }

        if (!this.datesForPage[pageKey].hasOwnProperty(date)) {
            this.datesForPage[pageKey][date] =
                Object.keys(this.datesForPage[pageKey]).length + 1;
        }
    }

    /**
     * @param {string} pageKey
     * @param {number} result
     */
    static #setBestResults(pageKey, result) {
        if (!this.bestResults.hasOwnProperty(pageKey)) {
            this.bestResults[pageKey] = result;
        } else {
            if (result > this.bestResults[pageKey]) {
                this.bestResults[pageKey] = result;
            }
        }
    }

    /**
     * save original thead to use it when user changes 'number of last days'
     */
    static saveTHead() {
        if (this.tHeadOriginal === null) {
            this.tHeadOriginal = document.getElementsByTagName('thead')[0].innerHTML;
        }
    }

    static restoreTHead() {
        if (this.tHeadOriginal === null) {
            this.saveTHead();
        } else {
            document.getElementsByTagName('thead')[0].innerHTML = this.tHeadOriginal;
        }
    }

    /**
     * @param {number} numberOfRecentDays
     */
    static #processRecentDates(numberOfRecentDays) {
        let dateCounter = 0;

        let trElement = document.querySelector('tbody tr.first-date');

        do {
            // "title" attribute was set before to cells with stats values (with percent value)
            // "title" shows number of times exercise was done, number of errors and time spent
            let tdList = trElement?.querySelectorAll('[title]');

            tdList?.forEach((tdTopElement) => {
                if (tdTopElement.getAttribute(this.TD_ATTRIBUTE) != this.TD_ATTRIBUTE_DATE_VALUE) {

                    // add class to stats column (with percent value)
                    let cssStr = 'tbody td[' + this.TD_ATTRIBUTE + '="' +
                        tdTopElement.getAttribute(this.TD_ATTRIBUTE) + '"]';
                    const tdElementList = document.querySelectorAll(cssStr);
                    tdElementList.forEach((tdElement) => {
                        tdElement.classList.add(this.RECENT_DATES_CLASS_NAME);
                    });

                    // add class to level header cell (A1 or A2 or B1 ...)
                    let level = Array.from(tdTopElement.classList).filter(
                        value => this.LEVEL_LIST.includes(value)
                    )[0];
                    const thLevelElement = document.querySelector(
                        'thead th[' + this.TD_ATTRIBUTE + '="' + level + '"]');
                    thLevelElement?.classList.add(this.RECENT_DATES_CLASS_NAME);

                    // add class to link header cell ('texte')
                    const aElement = document.querySelector(
                        'thead a[href*="' + tdTopElement.getAttribute(this.TD_ATTRIBUTE) + '"]');
                    aElement?.parentElement?.classList.add(this.RECENT_DATES_CLASS_NAME);

                    // add class to subject name header cell ('imparfait' or 'futur simple' etc)
                    cssStr = 'thead th[' + this.TD_ATTRIBUTE + '*="' +
                        tdTopElement.getAttribute(this.TD_ATTRIBUTE) + '"]';
                    const thSubjectElement = document.querySelector(cssStr);
                    thSubjectElement?.classList.add(this.RECENT_DATES_CLASS_NAME);
                }
            });

            trElement = trElement?.nextElementSibling;

            dateCounter++;

        } while (dateCounter < numberOfRecentDays);
    }


    static #fillPercentStats() {
        ['', 'A1', 'A2', 'B1', 'B2'].forEach((value) => { this.#fillPercentStatsPerLevel(value) });
    }


    /**
     * @param {string} level
     */
    static #fillPercentStatsPerLevel(level) {
        let allExercises;
        let completedExercises;

        if (level == '') {
            allExercises = document.querySelectorAll(`table thead tr:nth-child(3) th`).length;
            completedExercises = document.querySelectorAll(`table tbody tr.first-date td.done-earlier`).length;
        } else {
            allExercises = document.querySelectorAll(`table thead tr:nth-child(3) th.${level}`).length;
            completedExercises = document.querySelectorAll(`table tbody tr.first-date td.done-earlier.${level}`).length;
        }

        document.getElementById(`percent-of-completed-exercises-${level}`).innerText =
            String(Math.floor(100 * completedExercises / allExercises));

        document.getElementById(`number-of-completed-exercises-${level}`).innerText = String(completedExercises);
        document.getElementById(`number-of-all-exercises-${level}`).innerText = String(allExercises);
    }

    /**
     * This method is used to populate the "mini" table 
     * with exercise titles (like "Il est", "Impératif" etc)
     * 
     * @param {string} statsPageKey 
     * @returns string?
     */
    static #getExerciseTitleFromStatsPageKey(statsPageKey) {
        if (!this.exerciseTitle.hasOwnProperty(statsPageKey)) {

            // tr#exercise-title - second row in a table (after row of A1, A2, B1...)
            let trElement = document.getElementById('exercise-title');
            const thElement = trElement.querySelector('[data-key*="' + statsPageKey + '"]');
            if (!thElement) {
                console.error('StatsPageBuilder: cannot find exercise title for statsPageKey: ' + statsPageKey);
                return null;
            }
            const exerciseTitle = thElement.textContent.replace(/\n/g, '');
            this.exerciseTitle[statsPageKey] = exerciseTitle;

            trElement = document.getElementById('exercise-type');
            const exerciseType = trElement.querySelector('[href*="' + statsPageKey + '"]').textContent;
            if (exerciseType === 'liste') {
                this.exerciseTitle[statsPageKey] += ' (' + exerciseType + ')';
            }
        }

        return this.exerciseTitle[statsPageKey];
    }
}
