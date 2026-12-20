---
title: Aurum Studio AI Garment Flattening
emoji: 👗
colorFrom: yellow
colorTo: amber
sdk: gradio
sdk_version: 4.25.0
app_file: app.py
pinned: false
license: mit
short_description: ZeroGPU flat-lay reconstruction & unwrinkling for garments
---

# Aurum Studio — AI Garment Flattening Space

This Hugging Face Space hosts the ZeroGPU endpoint for Aurum Studio to reconstruct folded, wrinkled, or angled clothing photos into professional flat-lay studio product shots using `Qwen/Qwen-Image-Edit`.

## Setup Instructions
1. Create a new Space on [HuggingFace.co](https://huggingface.co/new-space).
2. Select **Gradio** SDK and **ZeroGPU** hardware.
3. Push `app.py` and `requirements.txt` to your Space repository.
4. Copy your Space URL (e.g., `your-username/garment-flattener`) into `.env`:
   ```env
   HF_SPACE_URL="your-username/garment-flattener"
   ```
