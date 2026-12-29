// Author: Vitaly Spirin

"use strict";

import BaseObject from '../BaseObject.mjs';
import Storage from '../Storage.mjs';
import implementationProgress from "../../data/implementationProgress.json" with { type: "json" };

export default class PageBuilderForImplementationProgress extends BaseObject {

    /**
     * @param {HTMLElement} menuElement
     * @param {HTMLTemplateElement} menuItemTemplate
     * @param {HTMLElement} tableElement
     * @param {HTMLTemplateElement} trTitleTemplate
     * @param {HTMLTemplateElement} trTemplate
     */
    static build(
        menuElement,
        menuItemTemplate,
        tableElement,
        trTitleTemplate,
        trTemplate
    ) {
        this.#buildMenu(menuElement, menuItemTemplate, implementationProgress);

        this.#buildTable(tableElement, trTitleTemplate, trTemplate, implementationProgress);
    }

    /**
     * @param {HTMLElement} menuElement
     * @param {HTMLTemplateElement} menuItemTemplate 
     * @param {any} implementationProgress 
     */
    static #buildMenu(menuElement, menuItemTemplate, implementationProgress) {
        let page = window.location.pathname.split('/').pop() + window.location.search;

        const menuItemElementFromTemplate = menuItemTemplate.content.firstElementChild;

        for (let menuItemName in implementationProgress) {
            let newMenuItemElement = /** @type {HTMLLIElement} */
                (menuItemElementFromTemplate.cloneNode(true));

            /** @type {HTMLElement} */ (newMenuItemElement.querySelector('.menu-item-text'))
                .innerText = menuItemName;

            /** @type {HTMLInputElement} */
            let radioButton = newMenuItemElement.querySelector('input[type="radio"]');
            radioButton.value = menuItemName;
            radioButton.onclick = () => {
                Storage.saveConfigForKey(page, radioButton.name, radioButton.value);

                const className = this.utils.removeSpecialChars(radioButton.value);
                this.#setVisible(className);
            };

            menuElement.appendChild(newMenuItemElement);
        }
    }

    /**
     * @param {HTMLElement} tableElement
     * @param {HTMLTemplateElement} trTitleTemplate 
     * @param {HTMLTemplateElement} trTemplate 
     * @param {any} implementationProgress 
     */
    static #buildTable(tableElement, trTitleTemplate, trTemplate, implementationProgress) {
        const tbodyElement = tableElement.querySelector('tbody');
        const trTitleElementFromTemplate = trTitleTemplate.content.firstElementChild;
        const trElementFromTemplate = trTemplate.content.firstElementChild;

        for (let menuItemName in implementationProgress) {
            let newTrTitleElement = /** @type {HTMLLIElement} */
                (trTitleElementFromTemplate.cloneNode(true));
            newTrTitleElement.classList.add(this.utils.removeSpecialChars(menuItemName));

            /** @type {HTMLElement} */ (newTrTitleElement.querySelector('td'))
                .innerText = menuItemName;

            tbodyElement.appendChild(newTrTitleElement);

            let nonImplementedCounter = 0;
            for (let exerciseName in implementationProgress[menuItemName]) {
                let newTrElement = /** @type {HTMLLIElement} */
                    (trElementFromTemplate.cloneNode(true));

                if (!this.#buildTr(newTrElement, implementationProgress, menuItemName, exerciseName)) {
                    nonImplementedCounter++;
                };

                tbodyElement.appendChild(newTrElement);
            }

            if (nonImplementedCounter > 0) {
                let menuItemTextElement = document.querySelector(`input[type="radio"][value="${menuItemName}"] + span`);
                menuItemTextElement.textContent += ' (' + nonImplementedCounter + ')';
            }
        }
    }

    /**
     * @param {HTMLElement} newTrElement
     * @param {any} implementationProgress 
     * @param {string} menuItemName 
     * @param {string} exerciseName 
     * 
     * @return {boolean} true - if implemented, false if not implemented
     */
    static #buildTr(newTrElement, implementationProgress, menuItemName, exerciseName) {
        let result = true;

        newTrElement.classList.add(this.utils.removeSpecialChars(menuItemName));

        const exerciseDataObj = implementationProgress[menuItemName][exerciseName];

        /** @type {HTMLElement} */
        let aElement = (newTrElement.querySelector('td:first-of-type a'));
        aElement.innerText = exerciseName;
        aElement.setAttribute("href", exerciseDataObj["original"]['info']);

        /** @type {HTMLElement} */
        aElement = (newTrElement.querySelector('td:nth-of-type(2) a'));
        aElement.setAttribute("href", exerciseDataObj["original"]["exercise"]);


        // implemented exercises column
        if (Object.hasOwn(exerciseDataObj["implementation"], "info")) {
            /** @type {HTMLElement} */
            aElement = (newTrElement.querySelector('td:nth-of-type(3) a.info'));
            aElement.setAttribute("href", exerciseDataObj["implementation"]["info"]);
        }

        if (Object.hasOwn(exerciseDataObj["implementation"], "exercise")) {
            /** @type {HTMLElement} */
            aElement = (newTrElement.querySelector('td:nth-of-type(3) a.exercise'));
            this.#setExercise(aElement, exerciseDataObj["implementation"]["exercise"][0]);

            if (exerciseDataObj["implementation"]["exercise"].length > 1) {
                /** @type {HTMLElement} */
                aElement = (newTrElement.querySelector('td:nth-of-type(3) a.exercise:last-of-type'));
                this.#setExercise(aElement, exerciseDataObj["implementation"]["exercise"][1]);
            }
        } else {
            newTrElement.classList.add('not-implemented');
            result = false;
        }

        return result;
    }

    /**
     * @param {HTMLElement} aElement
     * @param {string} exerciseLink
     */
    static #setExercise(aElement, exerciseLink) {
        aElement.setAttribute("href", exerciseLink);

        if (exerciseLink.slice(-5) === '.html') {
            aElement.textContent = exerciseLink.split('/').pop();
        }
    }

    /**
     * @param {string} className
     */
    static #setVisible(className) {
        /** @type {NodeListOf<HTMLTableRowElement>} */
        const visibleRowList = document.querySelectorAll(`tbody tr.${className}`);
        visibleRowList.forEach((trElement) => {
            trElement.style.display = 'table-row';
        });

        /** @type {NodeListOf<HTMLTableRowElement>} */
        const hiddenRowList = document.querySelectorAll(`tbody tr:not(.${className})`)
        hiddenRowList.forEach((trElement) => {
            trElement.style.display = 'none';
        });
    }


}
