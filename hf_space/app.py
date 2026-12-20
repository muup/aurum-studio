import spaces
import torch
from diffusers import QwenImageEditPipeline
import gradio as gr

# Initialize pipeline for ZeroGPU execution
pipe = QwenImageEditPipeline.from_pretrained(
    "Qwen/Qwen-Image-Edit", torch_dtype=torch.bfloat16
).to("cuda")

@spaces.GPU(duration=60)
def flatten_garment(image, garment_type="top", color="black"):
    if image is None:
        return None
        
    g_type = garment_type or "clothing item"
    g_color = color or "garment"
    
    prompt = (
        f"This photo shows a {g_color} {g_type} that is folded and wrinkled. "
        "Reconstruct and present it as a professional flat-lay product photo: "
        "fully unfolded, laid flat, smoothed of all wrinkles and creases, "
        "viewed directly from above, centered on a plain white background. "
        "Preserve the exact color, pattern, texture, and any visible logos or "
        "text faithfully — do not invent a different design."
    )
    result = pipe(image=image, prompt=prompt, num_inference_steps=30).images[0]
    return result

demo = gr.Interface(
    fn=flatten_garment,
    inputs=[
        gr.Image(type="pil", label="Input Garment Photo"), 
        gr.Textbox(label="garment_type", value="shirt"), 
        gr.Textbox(label="color", value="black")
    ],
    outputs=gr.Image(type="pil", label="Flattened Flat-Lay Photo"),
    title="Aurum Studio — AI Garment Flattening (ZeroGPU)",
    description="Professional AI flat-lay reconstruction powered by Qwen Image Edit & Hugging Face ZeroGPU."
)

if __name__ == "__main__":
    demo.launch()
