
// author: Vitaly Spirin

"use strict";

import Utils from "./Utils.mjs";

export default class BaseObject {
        static utils = Utils;

        static showWebPageIsBusy() {
                document.getElementsByTagName('body')[0].classList.add('busy');
        }

        static showWebPageNotBusy() {
                document.getElementsByTagName('body')[0].classList.remove('busy');
        }
}
