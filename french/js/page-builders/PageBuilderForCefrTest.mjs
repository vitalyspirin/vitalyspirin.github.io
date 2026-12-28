// Author: Vitaly Spirin

"use strict";

import BaseObject from '../BaseObject.mjs';

export default class PageBuilderForCefrTest extends BaseObject {

    /**
     * @param {HTMLElement} questionListElement
     * @param {string} level
     * @param {string} testQuestionTemplateId
     * @param {Array<{question: string, answers: string[], level: string, exercises: string[]}>} cefrTestData
     */
    static build(
        questionListElement,
        level,
        testQuestionTemplateId,
        cefrTestData
    ) {
        cefrTestData.forEach((questionData) => {

            if (questionData['level'] !== level) return;
            
            let newQuestion = this.clone(testQuestionTemplateId);

            /** @type {HTMLElement} */
            (newQuestion.querySelector('.question')).innerText = questionData['question'];
            newQuestion.classList.add(questionData['level']);

            newQuestion.querySelectorAll('li li').forEach((liElement, index) => {

                let inputElement = liElement.querySelector('input');
                inputElement.name = questionData['question'];
                if (index === 0) {
                    inputElement.required = true;
                }

                /** @type {HTMLElement} */
                (liElement.querySelector('.answer')).innerText = questionData['answers'][index];
            });

            let linksToExercises = /** @type {HTMLElement} */
                (newQuestion.querySelector('.links-to-exercises'));

            questionData['exercises'].forEach((link, index) => {
                if (index > 0) {
                    linksToExercises.insertAdjacentHTML("beforeend", ", &nbsp;&nbsp;");
                }
                const text = link.split('/').pop();
                linksToExercises.appendChild(this.createALink(link, text));
            });

            this.htmlHelper.randomizeLiList(newQuestion.querySelector('.answers'));

            questionListElement.appendChild(newQuestion);
        });
    }

}
