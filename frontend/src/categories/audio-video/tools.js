// Additional tools for the Audio & Video category.
const video = ".mp4,.mov,.mkv,.webm,.avi";
const audio = ".mp3,.wav,.m4a,.aac,.ogg,.flac";

export const tools = [
["merge-videos","Merge videos","Join multiple video clips into one MP4 file.",video,true],
    ["mute-video","Mute video","Remove the audio track from a video.",video],
    ["add-audio-video","Add audio to video","Add background music to a video clip.",video],
    ["resize-crop-video","Resize / crop video","Reframe a video to widescreen, vertical, or square.",video],
    ["rotate-flip-video","Rotate / flip video","Rotate or flip a sideways phone recording.",video],
    ["change-video-speed","Change video speed","Create slow-motion or fast-forward video.",video],
    ["reverse-video","Reverse video","Play a video clip backward.",video],
    ["extract-video-frames","Extract video frames","Save still images from selected video timestamps.",video],
    ["audio-format-converter","Audio format converter","Convert audio between MP3, WAV, OGG, AAC, and FLAC.",audio],
    ["merge-audio","Merge audio files","Join multiple audio tracks into one file.",audio,true],
    ["compress-audio","Compress audio","Reduce audio bitrate and file size.",audio],
    ["change-audio-speed","Change audio speed / pitch","Adjust playback speed or pitch of an audio track.",audio],
    ["volume-booster","Volume booster","Amplify or normalize a quiet audio track.",audio],
    ["reverse-audio","Reverse audio","Reverse an audio track.",audio],
    ["text-to-speech","Text to speech (TTS)","Turn typed text into spoken audio.",""],
    ["srt-subtitle-editor","SRT subtitle editor","Edit subtitle text and shift caption timing.",".srt"],
    ["burn-subtitles","Burn subtitles into video","Add SRT captions permanently to a video.",video],
    ["vocal-remover","Vocal remover","Separate vocals from instrumental audio.",audio],
    ["noise-reducer","Noise reducer","Reduce hiss and steady background noise in audio.",audio],
    ["webcam-tester","Webcam tester","Check camera preview, resolution, and microphone access.",""],
    ["tone-generator","Tone / frequency generator","Play a selected frequency for speaker testing.",""],
    ["youtube-thumbnail","YouTube thumbnail downloader","Download a thumbnail from a public YouTube video URL.",""],
];
