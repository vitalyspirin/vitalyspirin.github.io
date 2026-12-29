
// author: Vitaly Spirin

"use strict";

import BaseObject from './BaseObject.mjs';
import PageBuilderForStats from './page-builders/PageBuilderForStats.mjs';
import Storage from './Storage.mjs';

export class CheckboxesAndRadioButtons extends BaseObject {

    static setValuesBasedOnConfig(func = (() => { })) {
        if (document.getElementsByTagName('iframe#cefr-checkboxes').length != 0) {
            // wait till checkbox iframe is loaded
            setTimeout(this.setValuesBasedOnConfig, 20);
        } else {
            let page = window.location.pathname.split('/').pop() + window.location.search;

            this.setCheckboxesBasedOnConfig(page);
            this.setRadioButtonsBasedOnConfig(page);

            this.setEventHandlers(page, func);
            this.addCssClassesBasedOnSelection();

            this.setNumberOfDays(page);
        }
    }

    /**
     * @param {string} page 
     */
    static setNumberOfDays(page) {
        const numberOfDaysElement = /** @type HTMLInputElement */
            (document.getElementsByName('number-of-days').item(0));

        if (numberOfDaysElement === null) return; // index page (so no numberOfDaysElement)

        if (Storage.getConfigDataForKey(page, numberOfDaysElement.name) !== null) {
            numberOfDaysElement.value = Storage.getConfigDataForKey(page, numberOfDaysElement.name);
        }

        numberOfDaysElement.onchange = () => {
            Storage.saveConfigForKey(page, numberOfDaysElement.name, numberOfDaysElement.value);

            PageBuilderForStats.buildPage();
        }
    }

    /**
     * @param {string} page 
     * @returns 
     */
    static setCheckboxesBasedOnConfig(page) {
        const checkboxList = /** @type {NodeListOf<HTMLInputElement>} */
            (document.querySelectorAll('#checkboxes input[type="checkbox"]'));

        checkboxList.forEach((checkboxElement) => {
            if (Storage.getConfigDataForKey(page, checkboxElement.name) != null) {
                checkboxElement.checked = Storage.getConfigDataForKey(page, checkboxElement.name);
            } else if (checkboxElement.hasAttribute('data-unchecked')) {
                // uncheck 'recent-dates' checkbox
                checkboxElement.checked = false;
            } else {
                checkboxElement.checked = true;
            }
        });
    }


    /**
     * @param {string} page 
     */
    static setRadioButtonsBasedOnConfig(page) {

        // we need 'fieldset' in front of 'input[type="radio"]' for masculine-feminine.html
        // '#menu input[type="radio"]' for implementation-progress.html
        const radioList = /** @type {NodeListOf<HTMLInputElement>} */
            (document.querySelectorAll('fieldset input[type="radio"], #menu input[type="radio"]'));

        radioList.forEach((radioElement) => {
            if (Storage.getConfigDataForKey(page, radioElement.name) != null) {
                if (radioElement.value === Storage.getConfigDataForKey(page, radioElement.name)) {
                    radioElement.checked = true;
                }
            }
        });
    }

    /**
     * @param {string} page 
     * @param {function(): void } func
     */
    static setEventHandlers(page, func) {
        const checkboxAndRadioList = /** @type {NodeListOf<HTMLInputElement>} */
            (document.querySelectorAll('#checkboxes input[type="checkbox"], input[type="radio"]'));

        checkboxAndRadioList.forEach((checkboxOrRadioElement) => {
            checkboxOrRadioElement.onclick = () => {

                /** @type {string|boolean} */
                let value = checkboxOrRadioElement.value;

                if (checkboxOrRadioElement.type === 'checkbox') {
                    value = checkboxOrRadioElement.checked;
                }
                Storage.saveConfigForKey(
                    page,
                    checkboxOrRadioElement.name,
                    value
                );
                this.addCssClassesBasedOnSelection();

                this.showWebPageIsBusy();
                setTimeout(() => {
                    func();
                    this.showWebPageNotBusy();
                }, 0);
            }
        });
    }

    static addCssClassesBasedOnSelection() {
        const checkboxOrRadioElementList = /** @type {NodeListOf<HTMLInputElement>} */
            (document.querySelectorAll('#checkboxes input[type="checkbox"], input[type="radio"]'));

        checkboxOrRadioElementList.forEach((checkboxOrRadioElement) => {
            const element = document.getElementsByTagName('article')[0];

            let cssClass;
            if (checkboxOrRadioElement.type === 'checkbox') {
                cssClass = checkboxOrRadioElement.name;
            } else {
                cssClass = checkboxOrRadioElement.value;
            }

            if (checkboxOrRadioElement.checked) {
                element.classList.add(cssClass);
            } else {
                element.classList.remove(cssClass);
            }
        });
    }


}
