// Author: Vitaly Spirin

"use strict";

import BaseObject from '../BaseObject.mjs';

export default class PageBuilderForCefrTest extends BaseObject {

    /**
     * @param {HTMLElement} questionListElement
     * @param {string} testQuestionTemplateId
     * @param {Array<{question: string, answers: string[]}>} cefrTestData
     */
    static build(
        questionListElement,
        testQuestionTemplateId,
        cefrTestData
    ) {
        cefrTestData.forEach((questionData) => {

            let newQuestion = this.clone(testQuestionTemplateId);

            /** @type {HTMLElement} */
            (newQuestion.querySelector('.question')).innerText = questionData['question'];

            newQuestion.querySelectorAll('li li').forEach((liElement, index) => {

                let inputElement = liElement.querySelector('input');
                inputElement.name = questionData['question'];
                if (index === 0) {
                    inputElement.required = true;
                }

                /** @type {HTMLElement} */
                (liElement.querySelector('.answer')).innerText = questionData['answers'][index];
            });

            questionListElement.appendChild(newQuestion);
        });
    }

}
