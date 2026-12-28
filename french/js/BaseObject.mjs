
// author: Vitaly Spirin

"use strict";

import DateTimeUtils from "./DateTimeUtils.mjs";
import HtmlHelper from "./HtmlHelper.mjs";
import Utils from "./Utils.mjs";

export default class BaseObject {
        static utils = Utils;
        static dateTimeUtils = DateTimeUtils;
        static htmlHelper = HtmlHelper;

        /** @type {Object<string, HTMLElement>} */
        static templateList = {};

        static showWebPageIsBusy() {
                document.getElementsByTagName('body')[0].classList.add('busy');
        }

        static showWebPageNotBusy() {
                document.getElementsByTagName('body')[0].classList.remove('busy');
        }


        /**
         * @param {string} templateId
         * 
         * @returns {HTMLElement}
         */
        static clone(templateId) {
                if (!Object.hasOwn(this.templateList, templateId)) {
                        let templateElement = /** @type {HTMLTemplateElement} */
                                (document.getElementById(templateId));

                        this.templateList[templateId] = /** @type {HTMLElement} */
                                (templateElement.content.firstElementChild);
                }

                return /** @type {HTMLElement} */ (this.templateList[templateId].cloneNode(true));
        }

        /**
         * @param {string} link
         * @param {string} text
         * 
         * @returns {HTMLAnchorElement}
         */
        static createALink(link, text) {
                const aElement = document.createElement("a");
                aElement.href = link;
                aElement.textContent = text;

                return aElement;
        }
}
