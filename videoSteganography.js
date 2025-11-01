document.getElementById("videoStegoButton").addEventListener("click", () => {
    document.getElementById("textSection").classList.add("hidden");
    document.getElementById("imageSection").classList.add("hidden");
    document.getElementById("videoSection").classList.remove("hidden");
  });
  
  document.getElementById("encodeVideoSubmit").addEventListener("click", async () => {
    const videoFile = document.getElementById("videoInput").files[0];
    const hiddenVideoFile = document.getElementById("hiddenVideoInput").files[0];
    
    if (!videoFile || !hiddenVideoFile) {
        alert("Please select both the cover video and the hidden video.");
        return;
    }
  

    const videoArrayBuffer = await videoFile.arrayBuffer();
    const hiddenVideoArrayBuffer = await hiddenVideoFile.arrayBuffer();
    
 
    const hiddenVideoLength = hiddenVideoArrayBuffer.byteLength;
    const lengthBuffer = new Uint32Array([hiddenVideoLength]);
    const lengthArray = new Uint8Array(lengthBuffer.buffer);
    

    const marker = new TextEncoder().encode("HIDDEN_VIDEO_START");
    

    const outputBuffer = new Uint8Array(videoArrayBuffer.byteLength + hiddenVideoArrayBuffer.byteLength + lengthArray.byteLength + marker.byteLength);
    

    outputBuffer.set(new Uint8Array(videoArrayBuffer), 0);
    

    outputBuffer.set(marker, videoArrayBuffer.byteLength);
    outputBuffer.set(lengthArray, videoArrayBuffer.byteLength + marker.byteLength);
    

    outputBuffer.set(new Uint8Array(hiddenVideoArrayBuffer), videoArrayBuffer.byteLength + marker.byteLength + lengthArray.byteLength);
    

    const outputBlob = new Blob([outputBuffer], { type: videoFile.type });
    const url = URL.createObjectURL(outputBlob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'encoded_video.mp4';
    a.click();
  });
  
  document.getElementById("decodeVideoSubmit").addEventListener("click", async () => {
    const decodeVideoFile = document.getElementById("decodeVideoInput").files[0];
    
    if (!decodeVideoFile) {
        alert("Please select the encoded video.");
        return;
    }
    
    const videoArrayBuffer = await decodeVideoFile.arrayBuffer();
    const videoData = new Uint8Array(videoArrayBuffer);
    

    const marker = new TextEncoder().encode("HIDDEN_VIDEO_START");
    

    const markerPosition = videoData.lastIndexOf(marker[0]);
    for (let i = markerPosition; i >= 0; i--) {
        let found = true;
        for (let j = 0; j < marker.byteLength; j++) {
            if (videoData[i + j] !== marker[j]) {
                found = false;
                break;
            }
        }
        if (found) {
            const lengthBuffer = videoData.slice(i + marker.byteLength, i + marker.byteLength + 4);
            const hiddenVideoLength = new Uint32Array(lengthBuffer.buffer)[0];
            

            const hiddenVideoStart = i + marker.byteLength + 4;
            const hiddenVideoData = videoData.slice(hiddenVideoStart, hiddenVideoStart + hiddenVideoLength);
            

            const hiddenVideoBlob = new Blob([hiddenVideoData], { type: "video/mp4" });
            const url = URL.createObjectURL(hiddenVideoBlob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'hidden_video.mp4';
            a.click();
  
            document.getElementById("decodedVideoMessage").textContent = "Hidden video extracted!";
            return;
        }
    }
    
    alert("No hidden video found.");
  });
  
  