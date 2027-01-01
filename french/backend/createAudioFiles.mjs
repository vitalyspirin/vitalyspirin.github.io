// Author: Vitaly Spirin
//
// run with command: node  --experimental-modules createAudioFiles.mjs

"use strict";

// @ts-ignore
import * as fs from 'fs';
// @ts-ignore
import { exec } from 'child_process';

import Utils from '../js/Utils.mjs';
import AudioFile from './AudioFile.mjs';
// import GoogleTranslateAudio from './GoogleTranslateAudio.mjs';

import verbsInPresentTense from '../js/conjugations/verbsInPresentTense.mjs';
import verbsInFuturTense from '../js/conjugations/verbsInFutureTense.mjs';
import verbsInImperativeTense from '../js/conjugations/verbsInImperativeTense.mjs';
import verbsInImperfectTense from '../js/conjugations/verbsInImperfectTense.mjs';
import verbsInPresentPerfectTense from '../js/conjugations/verbsInPresentPerfectTense.mjs';
import verbsInConditionalPresentTense from '../js/conjugations/verbsInConditionalPresentTense.mjs';
import verbsInConditionalPerfectTense from '../js/conjugations/verbsInConditionalPerfectTense.mjs';
import verbsInPresentSubjunctiveTense from '../js/conjugations/verbsInPresentSubjunctiveTense.mjs';
import verbsInFuturePerfectTense from '../js/conjugations/verbsInFuturePerfectTense.mjs';

import { audioFileFolder as audioFileFolderForPresentTense } from '../js/conjugations/verbsInPresentTense.mjs';
import { audioFileFolder as audioFileFolderForFutureTense } from '../js/conjugations/verbsInFutureTense.mjs';
import { audioFileFolder as audioFileFolderForImperativeTense } from '../js/conjugations/verbsInImperativeTense.mjs';
import { audioFileFolder as audioFileFolderForImperfectTense } from '../js/conjugations/verbsInImperfectTense.mjs';
import { audioFileFolder as audioFileFolderForPresentPerfectTense } from '../js/conjugations/verbsInPresentPerfectTense.mjs';
import verbsInPastPerfectTense, { audioFileFolder as audioFileFolderForPastPerfectTense } from '../js/conjugations/verbsInPastPerfectTense.mjs';
import { audioFileFolder as audioFileFolderForConditionalPresentTense } from '../js/conjugations/verbsInConditionalPresentTense.mjs';
import { audioFileFolder as audioFileFolderForConditionalPerfectTense } from '../js/conjugations/verbsInConditionalPerfectTense.mjs';
import { audioFileFolder as audioFileFolderForPresentSubjunctiveTense } from '../js/conjugations/verbsInPresentSubjunctiveTense.mjs';
import verbsInPresentPerfectSubjunctiveTense, { audioFileFolder as audioFileFolderForPresentPerfectSubjunctiveTense } from '../js/conjugations/verbsInPresentPerfectSubjunctiveTense.mjs';
import { audioFileFolder as audioFileFolderForFuturePerfectTense } from '../js/conjugations/verbsInFuturePerfectTense.mjs';
import verbsInPastHistoricTense, { audioFileFolder as audioFileFolderForPastHistoricTense } from '../js/conjugations/verbsInPastHistoricTense.mjs';

import wordListHMuet, { audioFileFolder as audioFileFolderHMuet } from '../js/vocabulary/hMuet.mjs';
import wordListNounGender, { audioFileFolder as audioFileFolderNounGender } from '../js/vocabulary/masculineFeminine.mjs';
import wordListFruitsVegetables, { audioFileFolder as audioFileFolderFruitsVegetables } from '../js/vocabulary/fruitsVegetables.mjs';
import wordListMeatSeafood, { audioFileFolder as audioFileFolderMeatSeafood } from '../js/vocabulary/meatSeafood.mjs';
import wordListPastries, { audioFileFolder as audioFileFolderPastries } from '../js/vocabulary/pastriesDairies.mjs';
import kitchenData from '../data/vocabulary/kitchen.json' with { type: "json" };
import HouseworkData from '../data/vocabulary/housework.json' with { type: "json" };

//saveAudioFilesForVerbList(verbsInPresentTense, audioFileFolderForPresentTense);
//saveAudioFilesForVerbList(verbsInFuturTense, audioFileFolderForFutureTense);
//saveAudioFilesForVerbList(verbsInImperfectTense, audioFileFolderForImperfectTense);
//saveAudioFilesForVerbList(verbsInPresentPerfectTense, audioFileFolderForPresentPerfectTense);


//saveAudioFilesBase64ForVerbList(verbsInPresentTense, audioFileFolderForPresentTense);
//saveAudioFilesBase64ForVerbList(verbsInFuturTense, audioFileFolderForFutureTense);
// saveAudioFilesBase64ForVerbList(verbsInPastPerfectTense, audioFileFolderForPastPerfectTense);
//saveAudioFilesBase64ForVerbList(verbsInConditionalPresentTense, audioFileFolderForConditionalPresentTense);
//saveAudioFilesBase64ForVerbList(verbsInConditionalPerfectTense, audioFileFolderForConditionalPerfectTense);
//saveAudioFilesBase64ForVerbList(verbsInImperfectTense, audioFileFolderForImperfectTense);
//saveAudioFilesBase64ForVerbList(verbsInPresentPerfectTense, audioFileFolderForPresentPerfectTense);
// saveAudioFilesBase64ForVerbList(verbsInImperativeTense, audioFileFolderForImperativeTense);
// saveAudioFilesBase64ForVerbList(verbsInPresentSubjunctiveTense, audioFileFolderForPresentSubjunctiveTense);
// saveAudioFilesBase64ForVerbList(verbsInPresentPerfectSubjunctiveTense, audioFileFolderForPresentPerfectSubjunctiveTense);
// saveAudioFilesBase64ForVerbList(verbsInFuturePerfectTense, audioFileFolderForFuturePerfectTense);
//  saveAudioFilesBase64ForVerbList(verbsInPastHistoricTense, audioFileFolderForPastHistoricTense);

// saveAudioFilesBase64ForInfinitive("Se déplaire", verbsInPresentSubjunctiveTense["Se déplaire"], audioFileFolderForPresentSubjunctiveTense);

// saveAudioFilesForWordList(wordListHMuet, audioFileFolderHMuet);
saveAudioFilesForWordList(wordListNounGender, audioFileFolderNounGender);
saveAudioFilesForWordList(wordListFruitsVegetables, audioFileFolderFruitsVegetables);
saveAudioFilesForWordList(wordListMeatSeafood, audioFileFolderMeatSeafood);
saveAudioFilesForWordList(wordListPastries, audioFileFolderPastries);
saveAudioFilesForWordList(kitchenData["data"], kitchenData["audioFileFolder"]);
saveAudioFilesForWordList(HouseworkData["data"], HouseworkData["audioFileFolder"]);

// saveAudioFileForOneWord('un manchons', 'manchon', 'vocabulary/kitchen', false);

/**
 * @param {Record<string, {article: string, level?:string, category?: string, scale?: number}>} wordList
 * @param {string} fileFolder
 * @param {boolean} onlyIfNotExists
 */
function saveAudioFilesForWordList(wordList, fileFolder, onlyIfNotExists = true) {
    let counter = 0;
    for (let word in wordList) {

        let audioStr;
        if (wordList[word]['article'].slice(-1) === "'") {
            audioStr = wordList[word]['article'] + word;
        } else {
            audioStr = wordList[word]['article'] + ' ' + word;
        }

        if (saveAudioFileForOneWord(audioStr, word, fileFolder, onlyIfNotExists)) {
            counter++;
        }
    }

    console.log("\n" + counter + ' files saved.');
}

/**
 * @param {string} audioStr 
 * @param {string} fileName
 * @param {string} fileFolder
 * @param {boolean} onlyIfNotExists
 * 
 * @returns {boolean} true if file saved, false if file already exists and onlyIfNotExists is true
 */
function saveAudioFileForOneWord(audioStr, fileName, fileFolder, onlyIfNotExists = true) {
    let result;

    const audioFile = new AudioFile();
    audioFile.addString(audioStr);
    const audioFileFullName = Utils.getAudioFileUrl(fileName, fileFolder, 'mp3');
    if (!onlyIfNotExists || !fs.existsSync(audioFileFullName)) {
        audioFile.saveAsBinary(audioFileFullName);
        console.log(audioFileFullName);
        result = true;
    } else {
        result = false;
    }

    return result;
}

/**
 * @param {Record<string, Record<string, string>>} verbList
 * @param {string} fileFolder
 */
function saveAudioFilesBase64ForVerbList(verbList, fileFolder) {
    let counter = 0;
    for (let infinitive in verbList) {

        saveAudioFilesBase64ForInfinitive(
            infinitive,
            verbList[infinitive],
            fileFolder
        );

        counter++;
    }

    console.log("\n" + counter + ' files saved.');
}

/**
 * @param {string} infinitive
 * @param {Record<string, string>} conjugationList
 * @param {string} fileFolder
 */
function saveAudioFilesBase64ForInfinitive(infinitive, conjugationList, fileFolder) {
    const audioFile = new AudioFile();

    for (let pronoun in conjugationList) {
        let audioStr = pronoun;

        if (pronoun.slice(-1) != "'") {
            audioStr += ' '; // compare: "J'aurai" vs "Tu aura"
        }

        if (!(typeof conjugationList[pronoun] == "string")) {
            console.error('The following must be of type "string" but it is of type "' +
                Utils.getType(conjugationList[pronoun]) + '" :');
            console.error(conjugationList[pronoun]);
            console.error();
        } else {
            audioStr += conjugationList[pronoun];
            audioFile.addString(audioStr);
        }
    }

    const audioFileName = Utils.getAudioFileUrl(infinitive, fileFolder, 'json');
    audioFile.save(audioFileName);
    console.log(audioFileName);

    return audioFileName;
}


