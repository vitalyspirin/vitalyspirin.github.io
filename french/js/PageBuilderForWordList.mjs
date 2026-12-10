// Author: Vitaly Spirin

"use strict";

import HtmlHelper from './HtmlHelper.mjs';
import BaseObject from './BaseObject.mjs';
import { Resolver } from './Resolver.mjs';
import { SpeakerPhone } from './SpeakerPhone.mjs';
import Utils from './Utils.mjs';

export default class PageBuilderForWordList extends BaseObject {

    /**
     * @param {Record<string, {article: string, level: string, translation?: string}>} wordListStructure 
     * @param {string} fileFolder 
     */
    static async build(wordListStructure, fileFolder) {
        this.showWebPageIsBusy();

        await setTimeout(() => {
            this.buildAsync(wordListStructure, fileFolder);
            this.showWebPageNotBusy();
        }, 0);
    }

    /**
     * @param {Record<string, {article: string, level: string, translation?: string}>} wordListStructure 
     * @param {string} fileFolder 
     */
    static async buildAsync(wordListStructure, fileFolder) {
        let templateBlock = /** @type {HTMLTemplateElement} */ (
            document.getElementById('template-li-for-one-word')
        ).content.firstElementChild;

        const wordListContainer = document.getElementById('word-list');
        wordListContainer.innerHTML = '';

        for (let word in wordListStructure) {
            let worldLiBlock = /** @type {HTMLElement} */ (templateBlock.cloneNode(true));

            worldLiBlock.classList.add(wordListStructure[word].level);

            let wordElement = worldLiBlock.querySelector('[title="article"]');
            wordElement.textContent = word;
            let titleHint = wordListStructure[word].article;
            if (wordListStructure[word].hasOwnProperty('translation')) {
                titleHint += ' - ' + wordListStructure[word].translation;
            }
            wordElement.setAttribute('title', titleHint);

            (/** @type {NodeListOf<HTMLInputElement>} */
                (worldLiBlock.querySelectorAll('.un-une input')))
                .forEach((inputElement) => {
                    inputElement.setAttribute('name', word);
                    if (inputElement.value === wordListStructure[word].article) {
                        inputElement.setAttribute('required', 'required');
                    }
                });

            (/** @type {NodeListOf<HTMLInputElement>} */
                (worldLiBlock.querySelectorAll('.mon-ma input, .son-sa input')))
                .forEach((inputElement) => {
                    inputElement.setAttribute('name', word);
                    if (this.utils.startsWithVowel(word)) {
                        if (inputElement.value === 'un') {
                            inputElement.setAttribute('required', 'required');
                        }
                    } else if (inputElement.value === wordListStructure[word].article) {
                        inputElement.setAttribute('required', 'required');
                    }
                });

            // add file name to audio element and event listener to speakerphone 
            // button will be added in Exercise class
            let audioFileName = fileFolder + '/' + word + '.mp3';
            worldLiBlock.querySelector("audio").src = audioFileName;

            wordListContainer.append(worldLiBlock);
        };

        HtmlHelper.randomizeLiList(wordListContainer);
    }

}
