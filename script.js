// document.addEventListener("dblclick", function () 
// {

//     let selectedWord = window.getSelection().toString().trim();

//     if (selectedWord) {

//         // Show loading first
//         document.getElementById("output").innerText = "Fetching meaning...";
//         document.getElementById("output").style.color = "black";

//         if (selectedWord.includes(" ")) {
//     // PHRASE CASE

//     document.getElementById("output").innerText = "Fetching phrase meaning...";

//     let phrase = selectedWord.replace(/\s+/g, "+");

//     fetch(`https://api.datamuse.com/words?ml=${phrase}`)
//         .then(response => response.json())
//         .then(data => {

//             if (data.length > 0) {
//                 let results = data.slice(0, 5)
//                     .map(item => "- " + item.word)
//                     .join("\n");

//                 document.getElementById("output").innerText =
//                     `${selectedWord}:\n${results}`;
//             } else {
//                 document.getElementById("output").innerText =
//                     "No phrase meaning found.";
//             }
//         })
//         .catch(() => {
//             document.getElementById("output").innerText =
//                 "Error fetching phrase meaning.";
//         });

// } else {
//     // SINGLE WORD CASE
//         fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${selectedWord}`)
//             .then(response => response.json())
//             .then(data => {

//     let meanings = data[0].meanings;

//     let resultText = "";

//     meanings.forEach((meaningObj) => {

//         let partOfSpeech = meaningObj.partOfSpeech;
//         let definitions = meaningObj.definitions;

//         resultText += `\n(${partOfSpeech})\n`;

//         definitions.slice(0, 2).forEach((def, index) => {
//             resultText += `${index + 1}. ${def.definition}\n`;
//         });

//     });

//     document.getElementById("output").innerText =
//         `${selectedWord}:\n${resultText}`;
// })
//             .catch(error => {
//                 document.getElementById("output").innerText =
//                     "Meaning not found!";
//             });
//     }

// }});



// ✅ PDF UPLOAD LOGIC

document.getElementById("pdfInput").addEventListener("change", function (event) {

    const file = event.target.files[0];

    if (file && file.type === "application/pdf") {

        const fileReader = new FileReader();

        fileReader.onload = function () {

            const typedArray = new Uint8Array(this.result);

            pdfjsLib.getDocument(typedArray).promise.then(pdf => {

                let textContent = "";
                let totalPages = pdf.numPages;
                let count = 0;

                for (let i = 1; i <= totalPages; i++) {

                    pdf.getPage(i).then(page => {

                        page.getTextContent().then(text => {

                            let pageText = text.items.map(item => item.str).join(" ");

                            textContent += pageText + "\n\n";

                            count++;

                            if (count === totalPages) {
                                document.getElementById("pdfText").innerText = textContent;
                            }

                        });

                    });
                }

            });

        };

        fileReader.readAsArrayBuffer(file);
    }

});

let lastSelectedText = "";

// ✅ POPUP FUNCTION
function showPopup(text, x, y) {
    const popup = document.getElementById("popup");

    popup.innerText = text;
    popup.style.left = x + "px";
    popup.style.top = y + "px";
    popup.style.display = "block";
}

// ✅ MAIN FUNCTION
function handleSelection(selectedWord) {

    if (!selectedWord || selectedWord === lastSelectedText) return;

    lastSelectedText = selectedWord;

    const selection = window.getSelection();
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const x = rect.left + window.scrollX;
    const y = rect.bottom + window.scrollY;

    // Show loading popup
    showPopup("Fetching meaning...", x, y);

    // PHRASE CASE
    if (selectedWord.includes(" ")) {

        let phrase = selectedWord.replace(/\s+/g, "+");

        fetch(`https://api.datamuse.com/words?ml=${phrase}`)
            .then(response => response.json())
            .then(data => {

                let finalText;

                if (data.length > 0) {
                    let results = data.slice(0, 5)
                        .map(item => "- " + item.word)
                        .join("\n");

                    finalText = `${selectedWord}:\n${results}`;
                } else {
                    finalText = "No phrase meaning found.";
                }

                showPopup(finalText, x, y);
            })
            .catch(() => {
                showPopup("Error fetching phrase meaning.", x, y);
            });

    } else {
        // SINGLE WORD CASE

        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${selectedWord}`)
            .then(response => response.json())
            .then(data => {

                let meanings = data[0].meanings;
                let resultText = "";

                meanings.forEach((meaningObj) => {

                    let partOfSpeech = meaningObj.partOfSpeech;
                    let definitions = meaningObj.definitions;

                    resultText += `\n(${partOfSpeech})\n`;

                    definitions.slice(0, 2).forEach((def, index) => {
                        resultText += `${index + 1}. ${def.definition}\n`;
                    });

                });

                let finalText = `${selectedWord}:\n${resultText}`;

                showPopup(finalText, x, y);
            })
            .catch(() => {
                showPopup("Meaning not found!", x, y);
            });
    }
}


// 🔹 DOUBLE CLICK → single word
document.addEventListener("dblclick", function () {
    let selectedWord = window.getSelection().toString().trim();

    if (selectedWord && !selectedWord.includes(" ")) {
        handleSelection(selectedWord);
    }
});


// 🔹 MOUSE RELEASE → phrases or manual selection
document.addEventListener("mouseup", function () {
    let selectedWord = window.getSelection().toString().trim();

    if (selectedWord) {
        handleSelection(selectedWord);
    }
});


// ✅ Hide popup when clicking elsewhere
document.addEventListener("click", function () {
    document.getElementById("popup").style.display = "none";
});