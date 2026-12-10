// Author: Vitaly Spirin

"use strict";

import Timer from './Timer.mjs';

export class SpeakerPhone {
    /**
     * @param {HTMLElement} speakerPhoneElement
     * @param {string} fileFolder
     * @param {string} fullFileName
     * @param {string|null} jsonIndex
     */
    static init(speakerPhoneElement, fileFolder, fullFileName, jsonIndex = null) {

        speakerPhoneElement.onfocus = () => {
            Timer.restartIfNecessary();
        }

        speakerPhoneElement.onblur = () => {
            Timer.setDuration(fileFolder);
        }

        speakerPhoneElement.onclick = async (/** @type Event */event) => {
            let audioElement = /** @type {HTMLElement} */
                (event.currentTarget).getElementsByTagName("audio")[0];

            if (!audioElement.src.startsWith('blob:')) {
                const response = await fetch(fullFileName)
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }

                if (jsonIndex != null) {
                    const json = await response.json();
                    audioElement.src = json[jsonIndex];
                } else {
                    const blob = await response.blob();
                    audioElement.src = URL.createObjectURL(blob);
                }
            }

            audioElement.play();
        }

    }
}
