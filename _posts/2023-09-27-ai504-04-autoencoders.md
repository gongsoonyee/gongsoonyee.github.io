---
layout: post
title: "[AI504] Week 4: Autoencoders"
date: 2023-09-27 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-ai504/04_autoencoders_p003.png
---


- 원본: [04_autoencoders.pdf](<../../original/AI504/pdf/04_autoencoders.pdf>)
- 페이지 수: 60
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

인코더와 디코더가 입력을 잠재 표현으로 압축하고 다시 복원하는 오토인코더의 구조를 공부했다. 재구성 결과와 잠재 공간을 살펴보며, 압축 표현이 데이터의 중요한 특징을 담도록 학습된다는 점을 정리했다.

---

## 강의자료 원문

### 페이지 1

> AI504: Programming for Artificial Intelligence
>
> Week 4: Autoencoders


### 페이지 2

> Today’s Topic
> • Latent representation
> • Autoencoders
> • Training Process (not just for autoencoders)
> • Visualization
> • Autoencoder variants
> • Denoising autoencoder
> • Sparse autoencoder

### 페이지 3

> Latent Representation

![잠재 표현 — PDF 3페이지](/assets/images/course-ai504/04_autoencoders_p003.png)
### 페이지 4

> Latent Representation
> • Man/Woman classification with an MLP.
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> Long hair?
> h1
>
>
>
>
> ...
> Mustache?
> h2
> y Man or Woman?
> h3
> Ribbon?
> ...
>
> h4
> Make up?
> …
> …
> …

### 페이지 5

> Latent Representation
> • 4-dimensional hidden representation
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> Long hair?
> h1
>
>
>
>
> ...
> Mustache?
> h2
> y Man or Woman?
> h3
> Ribbon?
> ...
>
> h4
> Make up?
> …
> …
>
>
>
>
> This is a 4-dimensional latent representation vector for the given image.
> …

### 페이지 6

> Latent Representation
>
> 0.8
> Linear?/Non-linear? Transformation
> 0.1
>
> 0.9
>
> 0.4
>
>
>
>
> 0.1
>
> 0.2
>
> 0.1
>
> 0.1

### 페이지 7

> Latent Representation
> Original Space (784-D) Latent Space (4-D)
> 0.8 0.5
>
> 0.1 0.4
> 0.2
> 0.9 0.6
> 0.3
> 0.4 0.5
> 0.4 0.6
>
> 0.4 0.2
> 0.1
> 0.2
> 0.9
> 0.8
> 0.7
> 0.9
> 0.2
> 0.1
> 0.1
> 0.6

### 페이지 8

> Latent Representation
> Latent Space (4-D)
>
>
>
>
> Ribbon
> 0.8 0.5
>
> 0.1 0.4
> 0.2
> 0.9 0.6
> 0.3 Consists of 4 axes:
> 0.4 0.5
> 0.4 0.6 • Long Hair?
> 0.4 0.2 • Mustache?
> 0.1
> 0.9
> 0.2 • Ribbon? Long Hair
> 0.8
> 0.9
> 0.7 • Make up?
> 0.2
> 0.1
> 0.1
> 0.6

### 페이지 9

> Latent Space
> • How did we learn this space?
> • By minimizing the cross entropy loss!
>
>
>
>
> https://colah.github.io/posts/2014-03-NN-Manifolds-Topology/
>
>
> Learning the 2D space for classification

### 페이지 10

> Latent Space
> • Your latent space is shaped by your loss function (your task)
> • Man/Woman classification
> • Iris classification
> • House price regression
> • Word embedding
> • French-English translation

### 페이지 11

> Latent Space
> • Your latent space is shaped by your loss function (your task)
> • Man/Woman classification
> • Iris classification
> • House price regression
> • Word embedding
> • French-English translation
> • Image compression

### 페이지 12

> Autoencoders

### 페이지 13

> Autoencoder
> • Consists of Encoder and Decoder
>
>
> -1.2
> Encoding (Compression) Decoding (Decompression)
> 3.1
>
> 0.2
>
> -0.9
>
>
>
>
> Code , Latent Variables, Latent Representation

![인코더-디코더 오토인코더 — PDF 13페이지](/assets/images/course-ai504/04_autoencoders_p013.png)
### 페이지 14

> Autoencoder
> • Consists of Encoder and Decoder
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> -1.2
>
> 3.1
> f(W1x+b1) f(W2z+b2)
> 0.2
>
> -0.9
> …
>
>
>
>
> …
> z
> …
>
>
>
>
> …
> …
>
>
>
>
> …
> x x’

### 페이지 15

> Autoencoder
> • Consists of Encoder and Decoder
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> • Encoding
> • z = f(W1x+b1)
> -1.2
> • Decoding
> f(W1x+b1)
> 3.1
> f(W2z+b2) • x’= f(W2z+b2)
> 0.2
>
> -0.9 • Loss
> • ℒ x, x′ = ? ?
> …
>
>
>
>
> …
> z
> …
>
>
>
>
> …
> …
>
>
>
>
> …
>
>
>
>
> x x’

### 페이지 16

> Autoencoder
> • Mean Squared Error (MSE) loss
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> • Encoding
> • z = f(W1x+b1)
> -1.2
> • Decoding
> f(W1x+b1)
> 3.1
> f(W2z+b2) • x’= f(W2z+b2)
> 0.2
>
> -0.9 • Loss
> • ℒ x, x′ = x − x′ 22
> …
>
>
>
>
> …
> z
> …
>
>
>
>
> …
>
>
>
> (Squared Error)
> …
>
>
>
>
> …
>
>
>
>
> x x’

### 페이지 17

> Autoencoder
> • Using muliple layers
> • Encoding
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> • h = f(W1x+b1)
> • z = f(W2h+b2)
> -1.2
>
> 3.1
> • Decoding
> h
> 0.2
> h’
> • h’= f(W3z+b3)
> -0.9 • x’= f(W4h’+b4)
> …
>
>
>
>
> …
> z
> …
>
>
>
>
> …
> …
>
>
>
>
> …
> x x’

### 페이지 18

> Autoencoder
> • Compression
> Information Bottleneck
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> -1.2 Need to pack all information in 4-D
> 3.1 ➔ Need to learn some useful hidden features
> f(W1x+b1) f(W2z+b2)
> 0.2
>
> -0.9
> …
>
>
>
>
> …
> z
> …
>
>
>
>
> …
> …
>
>
>
>
> …
>
>
>
>
> x x’

### 페이지 19

> Autoencoder
> • Compression
> Information Bottleneck
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> Still consists of 4 axes?
> • Long Hair?
> • Mustache?
> -1.2
> • Ribbon?
> f(W1x+b1)
> 3.1
> f(W2z+b2) • Make up?
> 0.2
>
> -0.9
> …
>
>
>
>
> …
> z
> …
>
>
>
>
> …
> …
>
>
>
>
> …
>
>
>
>
> x x’

### 페이지 20

> Autoencoder
> • Compression
> Information Bottleneck
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> Still consists of 4 axes?
> • Long Hair?
> • Mustache?
> -1.2
> • Ribbon?
> f(W1x+b1)
> 3.1
> f(W2z+b2) • Make up?
> 0.2
>
> -0.9 Probably Not!
> - Think about PCA
> …
>
>
>
>
> …
> z
> …
>
>
>
>
> …
> …
>
>
>
>
> …
>
>
>
>
> x x’

### 페이지 21

> Autoencoders VS PCA
> • PCA • Autoencoder
> • Minimize reconstruction error • MInimize reconstruction error
> • == Maximize variance • == Maximize variance
> • Linear transformation • Non-Linear transformation
> • Select k var-maximizing bases • Use k dims to compress
> • Ignore small variance • Implicitly ignore small variance
> • Use kernels to map to higher dim space • Can easily map to higher dim space

### 페이지 22

> Autoencoder
> • Encoding to a higher dimensional space
> 0 1 0 0 0 1 0 0 0 0 1 1
>
>
>
>
> 0 1 0 0 0 1 0 0 0 0 1 1
> f(W1x+b1) f(W2z+b2) If dim(z) > dim(x),
> z
> what would happen to the MSE loss?
>
>
> x x’
> …
>
>
>
>
> …
> …
>
>
>
>
> …
> …
>
>
>
>
> …

### 페이지 23

> Training Process

### 페이지 24

> Training Neural Networks
> • Split into train/validation/test
> • Load data
> • Define a model M
> • Define loss L
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 25

> Training Neural Networks
> • Split into train/validation/test
> • 8:1:1, 6:2:2 depending on real-world use case
> • Consider N-fold cross validation
> ➔ Can use scikit-learn train_test_split

### 페이지 26

> Training Neural Networks
> • Split into train/validation/test
> • Load data
> • Entire data into the memory
> • Handling small datasets
> • Stream data from the disk
> • When data doesn’t fit in memory
> • When streaming from DB, video, audio
> ➔Use torch.utils.data.Dataset & torch.utils.data.DataLoader

### 페이지 27

> Training Neural Networks
> • Split into train/validation/test
> • Load data
> • Define a model M ➔ Use torch.nn.Module
> • Define loss L
> • Cross entropy, MSE, L2 Regularization
> ➔ Use torch.nn.* (or define your own)

### 페이지 28

> Training Neural Networks
> • Split into train/validation/test
> • Load data
> • Define a model M
> • Define loss L
> • Define optimizer O
> • SGD, Adagrad, Adam, Adamax, etc.
> ➔ Use torch.optim.*

### 페이지 29

> Training Neural Networks
> • Split into train/validation/test
> • Load data
> • Define a model M
> • Define loss L
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 30

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Fetch a random minibatch (X, y)
> • Define loss L • Push X through M
> • Obtain y’
> • Define optimizer O
> • Calculate L(y, y’)
> • Training Loop • Use O to update M’s params
> • Evaluate best M on test set • Evaluate M on validation set
> • If best validation perf, save M

### 페이지 31

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Fetch a random minibatch (X, y)
> • Define loss L
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 32

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Fetch a random minibatch (X, y)
> • Define loss L • X: B number of samples
> • y: B number of labels
> • Define optimizer O
> ➔ Use torch.utils.data.DataLoader
> • Training Loop
> • Evaluate best M on test set

### 페이지 33

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Fetch a random minibatch (X, y)
> • Define loss L • Push X through M
> ➔ y’ = M(X)
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 34

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Fetch a random minibatch (X, y)
> • Define loss L • Push X through M
> • Define optimizer O • Calculate L(y, y’)
> ➔c = L(y, y’)
> • Training Loop (Also print c every once in a while)
> • Evaluate best M on test set

### 페이지 35

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Fetch a random minibatch (X, y)
> • Define loss L • Push X through M
> • Obtain y’
> • Define optimizer O
> • Calculate L(y, y’)
> • Training Loop • Use O to update M’s params
> • Evaluate best M on test set ➔O.zero_grad()
> c.backward()
> O.step()

### 페이지 36

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Evaluate M on validation set
> • Define loss L
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 37

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Repeat for J batches of valid. set
> • Define loss L • Fetch next minibatch (X, y)
> • Define optimizer O • Use another DataLoader
> • Push X through M
> • Training Loop • Obtain y’
> • Evaluate best M on test set • Save batch performance
> • y == y’, (y – y’)2
> • Calculate validation performance

### 페이지 38

> Training Neural Networks
> • Split into train/validation/test • Repeat for N epochs
> • Load data • Repeat for K batches
> • Define a model M • Repeat for J batches of valid. set
> • Define loss L • Calculate validation performance
> • Define optimizer O • Accuracy, AUROC, MSE, etc.
> • If best validation perf so far, save M
> • Training Loop
> ➔copy.deepcopy(M.state_dict())
> • Evaluate best M on test set or torch.save(M.state_dict(), path)

### 페이지 39

> Training Neural Networks
> • Split into train/validation/test
> • Load data
> • Define a model M
> • Define loss L
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 40

> Training Neural Networks
> • Split into train/validation/test • Load best M
> • Load data • Evaluate best M on test set
> • Define a model M • Calculate test performance
> • Define loss L
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 41

> Training Neural Networks
> • Split into train/validation/test • Load best M
> • Load data ➔M.load_state_dict(model_state_dict)
> • Define a model M or M.load_state_dict(torch.load(path))
> • Define loss L
> • Define optimizer O
> • Training Loop
> • Evaluate best M on test set

### 페이지 42

> Training Neural Networks
> • Split into train/validation/test • Load best M
> • Load data • Repeat for T batches of test set
> • Define a model M • Fetch next minibatch (X, y)
> • Define loss L • Use another DataLoader
> • Push X through M
> • Define optimizer O
> • Obtain y’
> • Training Loop • Save batch performance
> • Evaluate best M on test set • y == y’, (y – y’)2
> • Calculate test performance
> • Accuracy, AUROC, RMSE, etc.

### 페이지 43

> Visualization

### 페이지 44

> Visualizing Latent Representations
> 0.5
>
> -2.1
>
> -1.8
>
> 1.7
> This pair should be closer than
> 0.9
>
> -1.9
>
> -2.6
>
> 1.9
>
>
> -1.2
>
> 3.1
>
> 0.2
>
> -0.9

### 페이지 45

> Visualizing Latent Representations
> 0.5
>
> -2.1
>
> -1.8
>
> 1.7
>
>
> 0.9
>
> -1.9
>
> -2.6
>
> 1.9
> This pair
> -1.2
>
> 3.1
>
> 0.2
>
> -0.9

### 페이지 46

> Visualizing Latent Representation
> • It’s easier to draw (or scatter) on a 2D plane

### 페이지 47

> Visualizing Latent Representations
> • We need an additional dimension reduction
> • From dim(z) to 2
> • So that we can plot on a 2D plane.

### 페이지 48

> Visualizing Latent Representations
> • We need an additional dimension reduction
> • From dim(z) to 2
> • So that we can plot on a 2D plane.
> • Popular algorithms
> • PCA
> • t-SNE
> • UMAP

### 페이지 49

> Visualizing Latent Representations
> • Popular algorithms
> • PCA
> • Variance-based
> • In scikit-learn
> • t-SNE
> • Distance-based
> • In scikit-learn
> • UMAP
> • Distance-based
> • Needs explicit installation
> • Depends on scikit-learn

### 페이지 50

> Visualizing Latent Representations
> • Popular algorithms
> • PCA
> • Variance-based
> • In scikit-learn
> • t-SNE
> • Distance-based
> • In scikit-learn
> See https://pair-code.github.io/understanding-umap/
> • UMAP for a comparison between t-SNE and UMAP
> • Distance-based
> • Needs explicit installation
> • Depends on scikit-learn

### 페이지 51

> Autoencoder Variants

### 페이지 52

> Sparse Autoencoder
> • Induce sparse latent representations
> • For better performance in downstream classification
>
> 0
> 0
> 0.2 0.2 0.2
> f(W1x+b1) f(W2z+b2)
> 0.8 0 0.8
> 0.3 0 0.3
> 0.6 0 0.6
> x 0.4 x’
> 0
> z

### 페이지 53

> Sparse Autoencoder
> • Induce sparse latent representations
> • For better performance in downstream classification
>
> 0
> Loss function = L(x, x’) + 𝛺(z)
> 0
> • Reconstruction L(x, x’)
> 0.2 0.2 0.2
> • Sparsity inducing term 𝛺(z)
> f(W1x+b1) f(W2z+b2)
> 0.8 0 0.8
> 0.3 0 0.3
> 0.6 0 0.6
> x 0.4 x’
> 0
> z

### 페이지 54

> Sparse Autoencoder
> • Induce sparse latent representations
> • For better performance in downstream classification
>
> 0
> Loss function = L(x, x’) + 𝛺(z)
> 0
> • Reconstruction L(x, x’)
> 0.2 0.2 0.2
> • Sparsity inducing term 𝛺(z)
> f(W1x+b1) f(W2z+b2)
> 0.8 0 0.8
> Using KL-divergence
> 0.3 0 0.3
> • 𝛺(z) = σ𝑖 𝐾𝐿 𝜌||𝜌ො𝑖
> 0.6 0 0.6
> • 𝜌ො𝑖 = Average activation of zj
> x 0.4 x’ • 𝜌 = Target Bernoulli dist. mean
> 0
> z

### 페이지 55

> Sparse Autoencoder
> • Induce sparse latent representations
> • For better performance in downstream classification
>
> 0
> Loss function = L(x, x’) + 𝛺(z)
> 0
> • Reconstruction L(x, x’)
> 0.2 0.2 0.2
> • Sparsity inducing term 𝛺(z)
> f(W1x+b1) f(W2z+b2)
> 0.8 0 0.8
> Using L1 Regularization
> 0.3 0 0.3
> • 𝛺(z) = 𝜆 σ𝑖 𝑧𝑖
> 0.6 0 0.6
> x 0.4 x’
> 0
> z

### 페이지 56

> Denoising Autoencoder
> • Reconstruct an input with random noise (i.e. corrupted input)
> • Small noise doesn’t affect higher-level representation (i.e. raw data)
> • Autoencoder must learn useful patterns to perform denoising
>
>
> 0.2
> Corrupt f(W1x෤ +b1) f(W1z+b1)
> 0.8
> 0.3
> 0.6
> 𝐱 𝐱෤ 𝐳 𝐱′

### 페이지 57

> Denoising Autoencoder
> • Reconstruct an input with random noise (i.e. corrupted input)
> • Small noise doesn’t affect higher-level representation (i.e. raw data)
> • Reminds you of something?
> • Autoencoder must learn useful patterns to perform denoising
>
> 0.2
> Corrupt f(W1x෤ +b1) f(W1z+b1)
> 0.8
> 0.3
> 0.6
> 𝐱 𝐱෤ 𝐳 𝐱′

### 페이지 58

> Denoising Autoencoder
> • Reconstruct an input with random noise (i.e. corrupted input)
> • Small noise doesn’t affect higher-level representation (i.e. raw data)
> • Reminds you of something? ➔ PCA
> • Autoencoder must learn useful patterns to perform denoising
>
> 0.2
> Corrupt f(W1x෤ +b1) f(W1z+b1)
> 0.8
> 0.3
> 0.6
> 𝐱 𝐱෤ 𝐳 𝐱′

### 페이지 59

> Denoising Autoencoder
> • Reconstruct an input with random noise (i.e. corrupted input)
> • Small noise doesn’t affect higher-level representation (i.e. raw data)
> • Autoencoder must learn useful patterns to perform denoising
>
>
> Loss function = L(x, x’)
> Corrupt f(W1x+b1)
> 0.2
> f(W1z+b1)
> • NOT L(෤𝐱, 𝐱′)
> 0.8
> 0.3
> 0.6 Corrupt
> �𝐱 𝐱�෤ 𝐳� 𝐱′
> �′ • Usually Gaussian noise

### 페이지 60

> AI504: Programming for Artificial Intelligence
>
> Week 4: Autoencoders


---

## 실습 코드 및 풀이

> 원본 노트북: [ai504_04_autoencoder_sol.ipynb](<../../original/AI504/실습/ai504_04_autoencoder_sol.ipynb>)

---

### [실습일 추정 2023-09-27] AI504 실습 4 — Autoencoder 풀이

In this session, we aim to familiarize ourselves with autoencoders, a special type of neural network architecture. We'll also delve into a variant known as a denoising autoencoder. By the end of this session, you will:

- Understand the basic architecture and functionality of an autoencoder.
- Implement a simple autoencoder and visualize its latent space.
- Modify the autoencoder to create a denoising version.  

Note: If you have any questions, please feel free to ask. For additional questions, post your questions in Classum.

#### 1. Settings

##### 1) Import required libraries


```python
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
import torch.nn.init as init
import torchvision.datasets as dset
import torchvision.transforms as transforms
from torch.utils.data import DataLoader
import matplotlib.pyplot as plt
import matplotlib as mpl
```

##### 2) Set hyperparameters


```python
batch_size = 256
learning_rate = 0.0002
num_epochs = 10
```

#### 2. Data

##### 1) Download Data


```python
mnist_train = dset.MNIST("./", train=True, transform=transforms.ToTensor(), target_transform=None, download=True)
mnist_test = dset.MNIST("./", train=False, transform=transforms.ToTensor(), target_transform=None, download=True)
mnist_train, mnist_val = torch.utils.data.random_split(mnist_train, [50000, 10000])
```

    Downloading http://yann.lecun.com/exdb/mnist/train-images-idx3-ubyte.gz
    Downloading http://yann.lecun.com/exdb/mnist/train-images-idx3-ubyte.gz to ./MNIST/raw/train-images-idx3-ubyte.gz



      0%|          | 0/9912422 [00:00<?, ?it/s]


    Extracting ./MNIST/raw/train-images-idx3-ubyte.gz to ./MNIST/raw
    
    Downloading http://yann.lecun.com/exdb/mnist/train-labels-idx1-ubyte.gz
    Downloading http://yann.lecun.com/exdb/mnist/train-labels-idx1-ubyte.gz to ./MNIST/raw/train-labels-idx1-ubyte.gz



      0%|          | 0/28881 [00:00<?, ?it/s]


    Extracting ./MNIST/raw/train-labels-idx1-ubyte.gz to ./MNIST/raw
    
    Downloading http://yann.lecun.com/exdb/mnist/t10k-images-idx3-ubyte.gz
    Downloading http://yann.lecun.com/exdb/mnist/t10k-images-idx3-ubyte.gz to ./MNIST/raw/t10k-images-idx3-ubyte.gz



      0%|          | 0/1648877 [00:00<?, ?it/s]


    Extracting ./MNIST/raw/t10k-images-idx3-ubyte.gz to ./MNIST/raw
    
    Downloading http://yann.lecun.com/exdb/mnist/t10k-labels-idx1-ubyte.gz
    Downloading http://yann.lecun.com/exdb/mnist/t10k-labels-idx1-ubyte.gz to ./MNIST/raw/t10k-labels-idx1-ubyte.gz



      0%|          | 0/4542 [00:00<?, ?it/s]


    Extracting ./MNIST/raw/t10k-labels-idx1-ubyte.gz to ./MNIST/raw
    



```python
mnist_train[0][0].size()    # (1, 28, 28)
```




    torch.Size([1, 28, 28])




```python
mnist_train[0][1]           # label
```




    3



##### 2) Set DataLoader


```python
dataloaders = {}
dataloaders['train'] = DataLoader(mnist_train, batch_size=batch_size, shuffle=True)
dataloaders['val'] = DataLoader(mnist_val, batch_size=batch_size, shuffle=False)
dataloaders['test'] = DataLoader(mnist_test, batch_size=batch_size, shuffle=False)
```


```python
len(dataloaders["train"])
```




    196



#### 3. Model & Optimizer

##### 1) Model


```python
# build your own autoencoder
# in my case: 784(28*28) -> 100 -> 30 -> 100 -> 784(28*28)

class Autoencoder(nn.Module):
    def __init__(self):
        super(Autoencoder,self).__init__()
        self.encoder = nn.Sequential(
            nn.Linear(28*28, 100),    
            nn.ReLU(),                          # activation function
            nn.Linear(100, 30),
            nn.ReLU()                           # activation function
        )
        
        self.decoder = nn.Sequential(
            nn.Linear(30, 100),
            nn.ReLU(),                          # activation function
            nn.Linear(100, 28*28),
            nn.Sigmoid()                           # activation function
        )

                
    def forward(self, x):                # x: (batch_size, 1, 28, 28)
        batch_size = x.size(0)
        x = x.view(-1, 28*28)                          # reshape to 784(28*28)-dimensional vector
        encoded = self.encoder(x)                      # hidden vector
        out = self.decoder(encoded).view(batch_size, 1, 28, 28)                 # final output. resize to input's size
        return out, encoded

```

##### 2) Loss func & Optimizer


```python
device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
print(device)
```

    cuda:0



```python
model = Autoencoder().to(device)
loss_func = nn.MSELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=learning_rate)
```

#### 4. Train 


```python
import time
import copy

def train_model(model, dataloaders, criterion, optimizer, num_epochs=10):
    """
    model: model to train
    dataloaders: train, val, test data's loader
    criterion: loss function
    optimizer: optimizer to update your model
    """
    since = time.time()

    train_loss_history = []
    val_loss_history = []

    best_model_wts = copy.deepcopy(model.state_dict())
    best_val_loss = 100000000

    for epoch in range(num_epochs):
        print('Epoch {}/{}'.format(epoch, num_epochs - 1))
        print('-' * 10)

        # Each epoch has a training and validation phase
        for phase in ['train', 'val']:
            if phase == 'train':
                model.train()            # Set model to training mode
            else:
                model.eval()            # Set model to evaluate mode

            running_loss = 0.0

            # Iterate over data.
            for inputs, labels in dataloaders[phase]:
                inputs = inputs.to(device)                                       # transfer inputs to GPU 

                # zero the parameter gradients
                optimizer.zero_grad()

                # forward
                # track history if only in train
                with torch.set_grad_enabled(phase == 'train'):

                    outputs, encoded = model(inputs)
                    loss = criterion(outputs, inputs)           # calculate a loss


                    # backward + optimize only if in training phase
                    if phase == 'train':
                        loss.backward()                             # perform back-propagation from the loss
                        optimizer.step()                             # perform gradient descent with given optimizer

                # statistics
                running_loss += loss.item() * inputs.size(0)                    

            epoch_loss = running_loss / len(dataloaders[phase].dataset)

            print('{} Loss: {:.4f}'.format(phase, epoch_loss))
            
            # deep copy the model
            if phase == 'train':
                train_loss_history.append(epoch_loss)

            if phase == 'val':
                val_loss_history.append(epoch_loss)

            if phase == 'val' and epoch_loss < best_val_loss:
                best_val_loss = epoch_loss
                best_model_wts = copy.deepcopy(model.state_dict())
            

        print()

    time_elapsed = time.time() - since
    print('Training complete in {:.0f}m {:.0f}s'.format(time_elapsed // 60, time_elapsed % 60))
    print('Best val Loss: {:4f}'.format(best_val_loss))

    # load best model weights
    model.load_state_dict(best_model_wts)
    return model, train_loss_history, val_loss_history
```


```python
best_model, train_loss_history, val_loss_history = train_model(model, dataloaders, loss_func, optimizer, num_epochs=num_epochs)
```

    Epoch 0/9
    ----------
    train Loss: 0.1106
    val Loss: 0.0694
    
    Epoch 1/9
    ----------
    train Loss: 0.0644
    val Loss: 0.0598
    
    Epoch 2/9
    ----------
    train Loss: 0.0542
    val Loss: 0.0490
    
    Epoch 3/9
    ----------
    train Loss: 0.0442
    val Loss: 0.0414
    
    Epoch 4/9
    ----------
    train Loss: 0.0393
    val Loss: 0.0376
    
    Epoch 5/9
    ----------
    train Loss: 0.0358
    val Loss: 0.0345
    
    Epoch 6/9
    ----------
    train Loss: 0.0330
    val Loss: 0.0319
    
    Epoch 7/9
    ----------
    train Loss: 0.0304
    val Loss: 0.0293
    
    Epoch 8/9
    ----------
    train Loss: 0.0279
    val Loss: 0.0270
    
    Epoch 9/9
    ----------
    train Loss: 0.0258
    val Loss: 0.0249
    
    Training complete in 1m 12s
    Best val Loss: 0.024937



```python
# Let's draw a learning curve like below.
plt.plot(train_loss_history, label='train')
plt.plot(val_loss_history, label='val')
plt.xlabel('epoch')
plt.ylabel('loss')
plt.legend()
plt.show()
```


    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_24_0.png)
    


#### 5. Check with Test Image


```python
with torch.no_grad():
    running_loss = 0.0
    for inputs, labels in dataloaders["test"]:
        inputs = inputs.to(device)

        outputs, encoded = best_model(inputs)
        test_loss = loss_func(outputs, inputs)
        
        running_loss += test_loss.item() * inputs.size(0)

    test_loss = running_loss / len(dataloaders["test"].dataset)
    print(test_loss)        
```

    0.024307482248544694



```python
out_img = torch.squeeze(outputs.cpu().data)
print(out_img.size())

for i in range(5):
    plt.subplot(1,2,1)
    plt.imshow(torch.squeeze(inputs[i]).cpu().numpy(),cmap='gray')
    plt.subplot(1,2,2)
    plt.imshow(out_img[i].numpy(),cmap='gray')
    plt.show()
```

    torch.Size([16, 28, 28])



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_27_1.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_27_2.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_27_3.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_27_4.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_27_5.png)
    


#### 6. Visualizing MNIST


```python
np.random.seed(42)

from sklearn.manifold import TSNE
```


```python
test_dataset_array = mnist_test.data.numpy() / 255
test_dataset_array = np.float32(test_dataset_array)
labels = mnist_test.targets.numpy()
```


```python
test_dataset_array = torch.tensor(test_dataset_array)
inputs = test_dataset_array.to(device)
outputs, encoded = best_model(inputs)
```


```python
encoded = encoded.cpu().detach().numpy()
tsne = TSNE()   
X_test_2D = tsne.fit_transform(encoded)
X_test_2D = (X_test_2D - X_test_2D.min()) / (X_test_2D.max() - X_test_2D.min())
```

    /home/ebcho/anaconda3/envs/torch/lib/python3.9/site-packages/sklearn/manifold/_t_sne.py:780: FutureWarning: The default initialization in TSNE will change from 'random' to 'pca' in 1.2.
      warnings.warn(
    /home/ebcho/anaconda3/envs/torch/lib/python3.9/site-packages/sklearn/manifold/_t_sne.py:790: FutureWarning: The default learning rate in TSNE will change from 200.0 to 'auto' in 1.2.
      warnings.warn(



```python
plt.scatter(X_test_2D[:, 0], X_test_2D[:, 1], c=labels, s=10, cmap="tab10")
plt.axis("off")
plt.show()
```


    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_33_0.png)
    


Let's make this diagram a bit prettier:


```python
# adapted from https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html
plt.figure(figsize=(10, 8))
cmap = plt.cm.tab10
plt.scatter(X_test_2D[:, 0], X_test_2D[:, 1], c=labels, s=10, cmap=cmap)
image_positions = np.array([[1., 1.]])
for index, position in enumerate(X_test_2D):
    dist = np.sum((position - image_positions) ** 2, axis=1)
    if np.min(dist) > 0.02: # if far enough from other images
        image_positions = np.r_[image_positions, [position]]
        imagebox = mpl.offsetbox.AnnotationBbox(
            mpl.offsetbox.OffsetImage(torch.squeeze(inputs).cpu().numpy()[index], cmap="binary"),
            position, bboxprops={"edgecolor": cmap(labels[index]), "lw": 2})
        plt.gca().add_artist(imagebox)
plt.axis("off")
plt.show()
```


    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_35_0.png)
    



```python

```

### Denoising Autoencoder


```python
model_D = Autoencoder().to(device)
loss_func = nn.MSELoss()
optimizer = torch.optim.Adam(model_D.parameters(), lr=learning_rate)
```


```python
# It's all the same except for one: adding noise to inputs
# copy train_model() code and just add 'noise part'
# Hint: You can make noise like this.
# noise = torch.zeros(inputs.size(0), 1, 28, 28)
# nn.init.normal_(noise, 0, 0.1)

def train_model_D(model, dataloaders, criterion, optimizer, num_epochs=10):
    """
    model: model to train
    dataloaders: train, val, test data's loader
    criterion: loss function
    optimizer: optimizer to update your model
    """
    since = time.time()

    train_loss_history = []
    val_loss_history = []

    best_model_wts = copy.deepcopy(model.state_dict())
    best_val_loss = 100000000

    for epoch in range(num_epochs):
        print('Epoch {}/{}'.format(epoch, num_epochs - 1))
        print('-' * 10)

        # Each epoch has a training and validation phase
        for phase in ['train', 'val']:
            if phase == 'train':
                model.train()            # Set model to training mode
            else:
                model.eval()            # Set model to evaluate mode

            running_loss = 0.0

            # Iterate over data.
            for inputs, labels in dataloaders[phase]:
                noise = torch.zeros(inputs.size(0), 1, 28, 28)
                nn.init.normal_(noise, 0, 0.1)
                noise = noise.to(device)
                inputs = inputs.to(device)
                noise_inputs = inputs + noise

                # zero the parameter gradients
                optimizer.zero_grad()

                # forward
                # track history if only in train
                with torch.set_grad_enabled(phase == 'train'):

                    outputs, encoded = model(noise_inputs)
                    loss = criterion(outputs, inputs)           # calculate a loss


                    # backward + optimize only if in training phase
                    if phase == 'train':
                        loss.backward()                             # perform back-propagation from the loss
                        optimizer.step()                             # perform gradient descent with given optimizer

                # statistics
                running_loss += loss.item() * inputs.size(0)                    

            epoch_loss = running_loss / len(dataloaders[phase].dataset)

            print('{} Loss: {:.4f}'.format(phase, epoch_loss))
            
            # deep copy the model
            if phase == 'train':
                train_loss_history.append(epoch_loss)

            if phase == 'val':
                val_loss_history.append(epoch_loss)

            if phase == 'val' and epoch_loss < best_val_loss:
                best_val_loss = epoch_loss
                best_model_wts = copy.deepcopy(model.state_dict())
            

        print()

    time_elapsed = time.time() - since
    print('Training complete in {:.0f}m {:.0f}s'.format(time_elapsed // 60, time_elapsed % 60))
    print('Best val Loss: {:4f}'.format(best_val_loss))

    # load best model weights
    model.load_state_dict(best_model_wts)
    return model, train_loss_history, val_loss_history
```


```python
best_model_D, train_loss_history_D, val_loss_history_D = train_model_D(model_D, dataloaders, loss_func, optimizer, num_epochs=num_epochs)
```

    Epoch 0/9
    ----------
    train Loss: 0.1169
    val Loss: 0.0704
    
    Epoch 1/9
    ----------
    train Loss: 0.0657
    val Loss: 0.0605
    
    Epoch 2/9
    ----------
    train Loss: 0.0539
    val Loss: 0.0475
    
    Epoch 3/9
    ----------
    train Loss: 0.0435
    val Loss: 0.0406
    
    Epoch 4/9
    ----------
    train Loss: 0.0378
    val Loss: 0.0355
    
    Epoch 5/9
    ----------
    train Loss: 0.0333
    val Loss: 0.0320
    
    Epoch 6/9
    ----------
    train Loss: 0.0307
    val Loss: 0.0298
    
    Epoch 7/9
    ----------
    train Loss: 0.0287
    val Loss: 0.0279
    
    Epoch 8/9
    ----------
    train Loss: 0.0268
    val Loss: 0.0260
    
    Epoch 9/9
    ----------
    train Loss: 0.0251
    val Loss: 0.0245
    
    Training complete in 3m 0s
    Best val Loss: 0.024543



```python
plt.plot(train_loss_history_D, label='train')
plt.plot(val_loss_history_D, label='val')
plt.xlabel('epoch')
plt.ylabel('loss')
plt.legend()
plt.show()
```


    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_41_0.png)
    



```python
with torch.no_grad():
    running_loss = 0.0
    for inputs, labels in dataloaders['test']:
        noise = nn.init.normal_(torch.FloatTensor(inputs.size(0), 1, 28, 28), 0, 0.1)
        noise = noise.to(device)
        inputs = inputs.to(device)
        noise_inputs = inputs + noise

        outputs, encoded = best_model_D(noise_inputs)
        test_loss = loss_func(outputs, inputs)

        running_loss += test_loss.item()* inputs.size(0)
        
    test_loss = running_loss / len(dataloaders['test'].dataset)
    print(test_loss) 
```

    0.023872109314799307



```python
out_img = torch.squeeze(outputs.cpu().data)
print(out_img.size())

for i in range(5):
    plt.subplot(1,2,1)
    plt.imshow(torch.squeeze(noise_inputs[i]).cpu().numpy(),cmap='gray')
    plt.subplot(1,2,2)
    plt.imshow(out_img[i].numpy(),cmap='gray')
    plt.show()
```

    torch.Size([16, 28, 28])



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_43_1.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_43_2.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_43_3.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_43_4.png)
    



    
![png](/assets/images/course-ai504/ai504_04_autoencoder_sol_43_5.png)
    



```python

```

#### 실습 과제 정리

입력 이미지를 잠재 표현으로 압축하는 인코더와 이를 복원하는 디코더를 구현해 오토인코더를 학습한다. 재구성 손실과 복원 결과를 비교하면서 비지도 표현 학습의 기본 흐름을 익힌다.

## 다음 회차: VAE

05회차의 VAE 개요와 원본 실습·풀이 노트북은 [05_vae.md](/ai504-05-vae/)에 정리했다.
