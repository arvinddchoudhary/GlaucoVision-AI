import tensorflow as tf # type: ignore
model = tf.keras.models.load_model("model.h5")
print(f"THE MODEL WANTS THIS SHAPE: {model.input_shape}")