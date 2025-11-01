
const textStegoButton = document.getElementById('textStegoButton');
const imageStegoButton = document.getElementById('imageStegoButton');
const mainSection = document.getElementById('mainSection');
const textSection = document.getElementById('textSection');
const imageSection = document.getElementById('imageSection');
const videoStegoButton = document.getElementById('videoStegoButton')
const videoSection = document.getElementById('videoSection')



textStegoButton.addEventListener('click', () => {
  mainSection.classList.add('hidden');
  textSection.classList.remove('hidden');
  imageSection.classList.add('hidden');
  videoSection.classList.add('hidden')
});


imageStegoButton.addEventListener('click', () => {
  mainSection.classList.add('hidden');
  imageSection.classList.remove('hidden');
  textSection.classList.add('hidden');
  videoSection.classList.add('hidden')

});


videoStegoButton.addEventListener('click', () => {
  mainSection.classList.add('hidden');
  imageSection.classList.remove('hidden');
  textSection.classList.add('hidden');
  videoSection.classList.add('hidden')

});



const zeroWidthSpace = '\u200B'; // Invisible character
const zeroWidthNonJoiner = '\u200C'; // Invisible character
const zeroWidthJoiner = '\u200D'; // Invisible character


const stringToBinary = (str) => {
  return str.split('').map((char) => char.charCodeAt(0).toString(2).padStart(8, '0')).join('');
};


const encodeMessageInText = (text, secretMessage) => {
  let binaryMessage = stringToBinary(secretMessage); 
  let encodedText = text;


  binaryMessage.split('').forEach((bit) => {
    if (bit === '0') {
      encodedText += zeroWidthSpace;
    } else {
      encodedText += zeroWidthJoiner;
    }
  });

  return encodedText;
};


const textInput = document.getElementById('textInput');
const textMessageInput = document.getElementById('textMessageInput');
const encodeTextSubmit = document.getElementById('encodeTextSubmit');

encodeTextSubmit.addEventListener('click', () => {
  const file = textInput.files[0];
  const secretMessage = textMessageInput.value;

  if (file && secretMessage) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const originalText = e.target.result;
      const encodedText = encodeMessageInText(originalText, secretMessage);

      const blob = new Blob([encodedText], { type: 'text/plain' });
      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(blob);
      downloadLink.download = 'encoded_message.txt';
      downloadLink.click();
      alert('Text file encoded and downloaded!');
    };
    reader.readAsText(file);
  } else {
    alert('Please select a text file and enter a secret message.');
  }
});


const binaryToString = (binary) => {
  return binary.match(/.{8}/g).map((byte) => String.fromCharCode(parseInt(byte, 2))).join('');
};


const decodeMessageFromText = (text) => {
  let binaryMessage = '';


  for (let i = 0; i < text.length; i++) {
    if (text[i] === zeroWidthSpace) {
      binaryMessage += '0';
    } else if (text[i] === zeroWidthJoiner) {
      binaryMessage += '1';
    }
  }

  return binaryToString(binaryMessage);
};


const decodeTextInput = document.getElementById('decodeTextInput');
const decodeTextSubmit = document.getElementById('decodeTextSubmit');
const decodedTextMessage = document.getElementById('decodedTextMessage');

decodeTextSubmit.addEventListener('click', () => {
  const file = decodeTextInput.files[0];

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const encodedText = e.target.result;
      const hiddenMessage = decodeMessageFromText(encodedText);
      decodedTextMessage.innerText = `Decoded message: ${hiddenMessage}`;
    };
    reader.readAsText(file);
  } else {
    alert('Please select a text file to decode.');
  }
});


const imageInput = document.getElementById('imageInput');
const messageInput = document.getElementById('messageInput');
const encodeSubmit = document.getElementById('encodeSubmit');
const canvas = document.getElementById('canvas');
const decodeImageInput = document.getElementById('decodeImageInput');
const decodeSubmit = document.getElementById('decodeSubmit');
const decodedMessage = document.getElementById('decodedMessage');
const ctx = canvas.getContext('2d');




encodeSubmit.addEventListener('click', () => {
  const message = messageInput.value;
  if (imageInput.files[0] && message) {
    const img = new Image();
    img.src = URL.createObjectURL(imageInput.files[0]);

    img.onload = function () {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const messageWithDelimiter = message + '@@@END@@@';
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imgData.data;
      let messageBits = [];


      for (let i = 0; messageWithDelimiter.length > i; i++) {
        let charBits = messageWithDelimiter.charCodeAt(i).toString(2).padStart(8, '0');
        messageBits = messageBits.concat(charBits.split('').map(Number));
      }


      for (let i = 0; messageBits.length > i; i++) {
        pixels[i * 4] = (pixels[i * 4] & 0xFE) | messageBits[i];
      }

      ctx.putImageData(imgData, 0, 0);
      canvas.style.display = 'block';
      alert('Message encoded! Right-click on the image and save it.');
    };
  } else {
    alert('Please select an image and enter a message.');
  }
});



decodeSubmit.addEventListener('click', () => {
  if (decodeImageInput.files[0]) {
    const img = new Image();
    img.src = URL.createObjectURL(decodeImageInput.files[0]);

    img.onload = function () {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imgData.data;
      let binaryMessage = '';
      let byte = '';

      for (let i = 0; i < pixels.length; i += 4) {
        byte += (pixels[i] & 1).toString();

        if (byte.length === 8) {
          const char = String.fromCharCode(parseInt(byte, 2));
          binaryMessage += char;
          byte = '';

          if (binaryMessage.endsWith('@@@END@@@')) {
            binaryMessage = binaryMessage.slice(0, -9);
            break;
          }
        }
      }

      decodedMessage.innerText = `Decoded message: ${binaryMessage}`;
    };
  } else {
    alert('Please select an image to decode.');
  }
});

