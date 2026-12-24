"""Per-service modules for the Audio & Video category."""
from importlib import import_module

SERVICES = {
    'video-to-mp3': import_module('.video_to_mp3', __name__),
    'compress-video': import_module('.compress_video', __name__),
    'video-convert': import_module('.video_convert', __name__),
    'trim-video': import_module('.trim_video', __name__),
    'video-to-gif': import_module('.video_to_gif', __name__),
    'audio-cutter': import_module('.audio_cutter', __name__),
    'audio-to-text': import_module('.audio_to_text', __name__),
    'screen-recorder': import_module('.screen_recorder', __name__),
    'merge-videos': import_module('.merge_videos', __name__),
    'mute-video': import_module('.mute_video', __name__),
    'add-audio-video': import_module('.add_audio_video', __name__),
    'resize-crop-video': import_module('.resize_crop_video', __name__),
    'rotate-flip-video': import_module('.rotate_flip_video', __name__),
    'change-video-speed': import_module('.change_video_speed', __name__),
    'reverse-video': import_module('.reverse_video', __name__),
    'extract-video-frames': import_module('.extract_video_frames', __name__),
    'audio-format-converter': import_module('.audio_format_converter', __name__),
    'merge-audio': import_module('.merge_audio', __name__),
    'compress-audio': import_module('.compress_audio', __name__),
    'change-audio-speed': import_module('.change_audio_speed', __name__),
    'volume-booster': import_module('.volume_booster', __name__),
    'reverse-audio': import_module('.reverse_audio', __name__),
    'text-to-speech': import_module('.text_to_speech', __name__),
    'srt-subtitle-editor': import_module('.srt_subtitle_editor', __name__),
    'burn-subtitles': import_module('.burn_subtitles', __name__),
    'vocal-remover': import_module('.vocal_remover', __name__),
    'noise-reducer': import_module('.noise_reducer', __name__),
    'webcam-tester': import_module('.webcam_tester', __name__),
    'tone-generator': import_module('.tone_generator', __name__),
    'youtube-thumbnail': import_module('.youtube_thumbnail', __name__),
}
BACKEND_SERVICES = {service_id: module.run for service_id, module in SERVICES.items() if module.BACKEND_SUPPORTED}
__all__ = ["BACKEND_SERVICES", "SERVICES"]
