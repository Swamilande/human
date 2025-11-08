"""\
File: backend/model/load_model.py
Role: Model loader helper for the backend.
Defines: `get_pipeline()` which returns a cached Hugging Face `sentiment-analysis` pipeline.
API endpoints: None (internal helper).
Connected to: `backend/app.py` which calls `get_pipeline()` to run inference.
Responsibilities: Instantiate and cache the HF pipeline, read `HF_MODEL` env var to choose model.
"""
from transformers import pipeline
import os
import logging
from typing import Optional
import torch

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration from environment variables
_MODEL_NAME = os.getenv("HF_MODEL", "distilbert-base-uncased-finetuned-sst-2-english")
_DEVICE = os.getenv("DEVICE", "auto")  # 'auto', 'cpu', 'cuda', or device index
_MAX_LENGTH = int(os.getenv("MAX_LENGTH", "512"))
_BATCH_SIZE = int(os.getenv("BATCH_SIZE", "1"))

# Global cache
_pipeline = None
_pipeline_lock = False


def _determine_device() -> int:
    """Determine the best device to use for inference.
    
    Returns:
        int: Device index (-1 for CPU, 0+ for GPU)
    """
    if _DEVICE == "auto":
        if torch.cuda.is_available():
            logger.info("CUDA available. Using GPU for inference.")
            return 0
        elif torch.backends.mps.is_available():
            logger.info("MPS (Apple Silicon) available. Using MPS for inference.")
            return 0
        else:
            logger.info("No GPU detected. Using CPU for inference.")
            return -1
    elif _DEVICE == "cpu":
        return -1
    elif _DEVICE == "cuda":
        if torch.cuda.is_available():
            return 0
        else:
            logger.warning("CUDA requested but not available. Falling back to CPU.")
            return -1
    else:
        try:
            return int(_DEVICE)
        except ValueError:
            logger.warning(f"Invalid DEVICE value: {_DEVICE}. Using CPU.")
            return -1


def get_pipeline(force_reload: bool = False):
    """Return a cached sentiment-analysis pipeline.
    
    Args:
        force_reload (bool): If True, forces reloading the pipeline even if cached.
    
    Returns:
        Pipeline: A Hugging Face sentiment-analysis pipeline.
        
    Raises:
        RuntimeError: If pipeline initialization fails.
    """
    global _pipeline, _pipeline_lock
    
    if _pipeline is not None and not force_reload:
        return _pipeline
    
    # Prevent concurrent initialization
    if _pipeline_lock:
        logger.warning("Pipeline is currently being initialized. Waiting...")
        while _pipeline_lock:
            pass
        return _pipeline
    
    try:
        _pipeline_lock = True
        logger.info(f"Initializing sentiment-analysis pipeline with model: {_MODEL_NAME}")
        
        device = _determine_device()
        
        # Initialize pipeline with error handling
        _pipeline = pipeline(
            "sentiment-analysis",
            model=_MODEL_NAME,
            device=device,
            max_length=_MAX_LENGTH,
            truncation=True,
            batch_size=_BATCH_SIZE
        )
        
        logger.info(f"Pipeline initialized successfully on device: {device}")
        logger.info(f"Configuration - Max Length: {_MAX_LENGTH}, Batch Size: {_BATCH_SIZE}")
        
        return _pipeline
        
    except Exception as e:
        logger.error(f"Failed to initialize pipeline: {str(e)}")
        raise RuntimeError(f"Pipeline initialization failed: {str(e)}") from e
    
    finally:
        _pipeline_lock = False


def unload_pipeline():
    """Unload the cached pipeline to free memory.
    
    Useful for memory management in resource-constrained environments.
    """
    global _pipeline
    if _pipeline is not None:
        logger.info("Unloading pipeline from memory.")
        _pipeline = None
        # Force garbage collection
        import gc
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()


def get_model_info() -> dict:
    """Get information about the current model configuration.
    
    Returns:
        dict: Model configuration details.
    """
    return {
        "model_name": _MODEL_NAME,
        "device": _DEVICE,
        "max_length": _MAX_LENGTH,
        "batch_size": _BATCH_SIZE,
        "cuda_available": torch.cuda.is_available(),
        "mps_available": torch.backends.mps.is_available(),
        "is_loaded": _pipeline is not None
    }


def health_check() -> bool:
    """Perform a health check on the pipeline.
    
    Returns:
        bool: True if pipeline is loaded and functional.
    """
    try:
        pipe = get_pipeline()
        # Test with a simple inference
        result = pipe("This is a test.")
        return result is not None and len(result) > 0
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return False


if __name__ == "__main__":
    # Test the module when run directly
    print("Model Loader Test")
    print("-" * 50)
    print("Model Info:")
    for key, value in get_model_info().items():
        print(f"  {key}: {value}")
    
    print("\nRunning health check...")
    if health_check():
        print("✓ Health check passed!")
        
        # Test inference
        print("\nTest inference:")
        pipe = get_pipeline()
        test_texts = [
            "I love this product!",
            "This is terrible.",
            "It's okay, nothing special."
        ]
        for text in test_texts:
            result = pipe(text)[0]
            print(f"  '{text}' -> {result['label']} ({result['score']:.4f})")
    else:
        print("✗ Health check failed!")