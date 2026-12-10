// Author: Vitaly Spirin

"use strict";

import { ErrorCounter } from './ErrorCounter.mjs';
import HtmlHelper from './HtmlHelper.mjs';
import { Resolver } from './Resolver.mjs';
import { SpeakerPhone } from './SpeakerPhone.mjs';
import Timer from './Timer.mjs';
import Utils from './Utils.mjs';

export default class Exercise {
    static RANDOMIZE_CLASS_NAME = 'randomize';

    static init(params = window.location.search) {
        const htmlElement = document.getElementsByTagName('article').item(0);

        const urlParams = new URLSearchParams(params);
        urlParams.forEach((key, value) => {
            htmlElement.classList.add(value);
        });

        this.#setTitle(urlParams);

        this.#randomizeIfNecessary();

        this.#initSpeakerPhones();

        ErrorCounter.initialize();

        return this;
    }

    static useOneTimerOnly() {
        Timer.isOneTimerOnly = true;
    }

    static #initSpeakerPhones() {
        /** @type {NodeListOf<HTMLElement>} */
        let speakerPhoneElements = document.querySelectorAll(".speakerphone");

        speakerPhoneElements.forEach((speakerPhoneElement) => {
            let audioFileName = speakerPhoneElement.querySelector("audio")
                .getAttribute("src");

            let audioFullFileName = Resolver.AUDIO_BASE_PATH +
                Utils.getAudioFileUrl(audioFileName, '');

            SpeakerPhone.init(
                speakerPhoneElement,
                '', // for ErrorCounter.getErrorCounterObj('')
                audioFullFileName
            );
        });
    }

    /**
     * @param {URLSearchParams} urlParams
     */
    static #setTitle(urlParams) {
        if (urlParams.has('title')) {
            document.getElementsByTagName('h1').item(0).innerText += ' - ' + urlParams.get('title');

            document.getElementsByTagName('title').item(0).innerText += ' - ' + urlParams.get('title');
        }
    }

    static #randomizeIfNecessary() {
        const listsToRandomize = /** @type {HTMLCollectionOf<HTMLElement>} */ (
            document.getElementsByClassName(this.RANDOMIZE_CLASS_NAME)
        );
        Array.from(listsToRandomize).forEach((listBlock) => {
            HtmlHelper.randomizeLiList(listBlock);
        });
    }
}

