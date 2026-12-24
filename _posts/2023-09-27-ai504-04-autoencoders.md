---
layout: post
title: "[AI504] 오토인코더와 잠재 표현"

description: "인코더와 디코더가 입력을 잠재 표현으로 압축하고 다시 복원하는 오토인코더의 구조를 공부했다. 재구성 결과와 잠재 공간을 살펴보며, 압축 표현이 데이터의 중요한 특징을 담도록 학습된다는 점을 정리했다."
date: 2023-09-27 12:00:00 +0900
categories: [ Study ]
tags: [대학원, AI504]
image: assets/images/course-ai504/04_autoencoders_p003.png
---

2023년 9월 27일

이번 수업에서는 지난주에 본 잠재 표현을 다시 짚은 뒤, 입력을 스스로 복원하도록 학습하는 오토인코더를 배웠습니다. 오토인코더뿐 아니라 모든 신경망에 공통으로 쓰이는 PyTorch 학습 과정, 잠재 표현 시각화 방법, 그리고 희소 오토인코더와 디노이징 오토인코더 같은 변형도 함께 다뤘습니다.

## 내용 정리

### 1. 잠재 표현과 잠재 공간

**잠재 공간은 손실 함수, 즉 어떤 작업을 풀게 하느냐에 따라 모양이 정해집니다.**

- 남자/여자 분류 MLP에서 은닉 뉴런 4개는 "긴 머리, 콧수염, 리본, 화장" 같은 축을 가진 4차원 잠재 표현이라고 볼 수 있습니다.
- 784차원 원본 공간의 이미지가 4차원 잠재 공간의 한 점으로 옮겨지는 셈이고, 이 변환은 선형일 수도 비선형일 수도 있습니다.
- 이 공간은 교차 엔트로피 손실을 최소화하는 과정에서 학습됩니다. 분류가 쉬워지도록 공간이 휘어지는 그림으로 설명을 들었습니다.
- 같은 데이터라도 남자/여자 분류, 붓꽃 분류, 집값 회귀, 단어 임베딩, 불어-영어 번역, 이미지 압축 등 작업이 다르면 서로 다른 잠재 공간이 만들어집니다.

### 2. 오토인코더의 구조

**인코더가 입력을 작은 코드 $z$로 압축하고, 디코더가 $z$에서 입력을 다시 복원합니다.**

- 인코딩: $z = f(W_1x + b_1)$
- 디코딩: $x' = f(W_2z + b_2)$
- 손실: 입력과 복원 결과의 차이, 보통 평균제곱오차(MSE)를 씁니다. $\mathcal{L}(x, x') = \lVert x - x'\rVert_2^2$
- 가운데의 $z$를 코드(code), 잠재 변수(latent variables), 잠재 표현이라고 부릅니다.
- 층을 여러 개 쓸 수도 있습니다. $h = f(W_1x+b_1)$, $z = f(W_2h+b_2)$, $h' = f(W_3z+b_3)$, $x' = f(W_4h'+b_4)$

### 3. 정보 병목과 PCA와의 비교

**모든 정보를 4차원 같은 좁은 공간에 담아야 하므로 쓸모 있는 은닉 특징을 배우게 되지만, 그 축이 사람이 해석할 수 있는 의미를 갖는다는 보장은 없습니다.**

- 이 좁은 통로를 정보 병목(information bottleneck)이라고 합니다.
- 분류 예시처럼 "긴 머리, 콧수염…" 같은 축이 생길까 하는 질문에 대한 답은 "아마 아니다"였고, PCA를 떠올려 보라는 힌트가 있었습니다.

| PCA | 오토인코더 |
|---|---|
| 복원 오차 최소화 = 분산 최대화 | 복원 오차 최소화 = 분산 최대화 |
| 선형 변환 | 비선형 변환 |
| 분산을 최대화하는 k개의 기저 선택 | k개 차원으로 압축 |
| 작은 분산은 버림 | 작은 분산을 암묵적으로 무시 |
| 고차원으로 보내려면 커널 필요 | 고차원으로 쉽게 보낼 수 있음 |

- $z$의 차원이 $x$보다 크면 어떻게 될까 하는 질문도 있었습니다. 병목이 없으면 입력을 그대로 복사하기만 해도 MSE가 0에 가까워질 수 있으므로, 쓸모 있는 특징을 배우게 하려면 다른 제약이 필요하다는 것이 요점이었습니다.

### 4. 신경망 학습 과정

**오토인코더에만 해당하지 않는, PyTorch로 모델을 학습시키는 표준 순서를 배웠습니다.**

1. 데이터를 학습/검증/테스트로 나눕니다. 실제 상황에 따라 8:1:1이나 6:2:2 정도로 나누고, N겹 교차 검증도 고려합니다. scikit-learn의 `train_test_split`을 쓸 수 있습니다.
2. 데이터를 불러옵니다. 작은 데이터는 전부 메모리에 올리고, 메모리에 들어가지 않거나 DB, 비디오, 오디오에서 읽는 경우에는 디스크에서 스트리밍합니다. `torch.utils.data.Dataset`과 `DataLoader`를 씁니다.
3. 모델 M을 `torch.nn.Module`로 정의합니다.
4. 손실 L을 정의합니다. 교차 엔트로피, MSE, L2 정규화 등은 `torch.nn`에 있고 직접 만들어도 됩니다.
5. 옵티마이저 O를 정의합니다. SGD, Adagrad, Adam, Adamax 등이 `torch.optim`에 있습니다.
6. 학습 루프를 돌립니다.
7. 가장 좋은 M을 테스트셋으로 평가합니다.

### 5. 학습 루프의 세부 단계

**N 에폭 동안 K개 미니배치를 돌며 갱신하고, 에폭마다 검증 성능을 확인해 가장 좋은 모델을 저장합니다.**

- 미니배치 $(X, y)$를 무작위로 가져옵니다. $X$는 B개의 샘플, $y$는 B개의 레이블이며 `DataLoader`가 이 일을 합니다.
- $y' = M(X)$로 순전파합니다.
- $c = L(y, y')$를 계산하고, 가끔 출력해서 학습이 잘 되는지 봅니다.
- `O.zero_grad()`, `c.backward()`, `O.step()` 순서로 파라미터를 갱신합니다.
- 검증 단계에서는 별도의 `DataLoader`로 검증셋 J개 배치를 돌며 배치별 성능(맞힌 개수, 제곱 오차 등)을 모아 정확도, AUROC, MSE 같은 검증 성능을 계산합니다.
- 지금까지 가장 좋은 검증 성능이면 `copy.deepcopy(M.state_dict())`로 복사하거나 `torch.save(M.state_dict(), path)`로 저장합니다.
- 마지막에 `M.load_state_dict(...)`로 최고 모델을 불러와 테스트셋 T개 배치로 정확도, AUROC, RMSE 등을 계산합니다.

### 6. 잠재 표현 시각화

**잠재 벡터는 보통 2차원보다 크므로, 평면에 그리려면 한 번 더 차원 축소를 해야 합니다.**

- 비슷한 입력의 잠재 벡터끼리는 가까워야 하는데, 이를 눈으로 확인하려면 2차원 산점도가 편합니다.

| 알고리즘 | 기준 | 사용 |
|---|---|---|
| PCA | 분산 기반 | scikit-learn에 포함 |
| t-SNE | 거리 기반 | scikit-learn에 포함 |
| UMAP | 거리 기반 | 별도 설치 필요(scikit-learn에 의존) |

### 7. 희소 오토인코더

**잠재 표현의 대부분이 0이 되도록 유도해서, 이후 분류 같은 다운스트림 작업 성능을 높이려는 변형입니다.**

- 손실 = 복원 손실 $L(x, x')$ + 희소성 유도 항 $\Omega(z)$
- KL 발산을 쓰는 방법: $\Omega(z) = \sum_i KL(\rho\,\Vert\,\hat\rho_i)$. 여기서 $\hat\rho_i$는 잠재 유닛의 평균 활성값, $\rho$는 목표 베르누이 분포의 평균(작은 값)입니다.
- L1 정규화를 쓰는 방법: $\Omega(z) = \lambda\sum_i |z_i|$

### 8. 디노이징 오토인코더

**입력에 무작위 노이즈를 넣어 손상시킨 뒤, 원래의 깨끗한 입력을 복원하도록 학습합니다.**

- 작은 노이즈는 높은 수준의 표현에 영향을 주지 않아야 한다는 생각에서 출발합니다. 노이즈를 걷어 내려면 오토인코더가 데이터의 쓸모 있는 패턴을 배워야 합니다.
- 작은 분산을 무시한다는 점에서 PCA와 닮았다는 설명이 있었습니다.
- 흐름: $x \to$ 손상 $\tilde{x} \to z = f(W_1\tilde{x}+b_1) \to x'$
- 손실은 $L(x, x')$이지, 손상된 입력과 비교하는 $L(\tilde{x}, x')$가 아닙니다.
- 손상에는 보통 가우시안 노이즈를 씁니다.

## 기억할 점

- 잠재 공간은 손실 함수(작업)가 결정합니다.
- 오토인코더는 $z = f(W_1x+b_1)$, $x' = f(W_2z+b_2)$, 손실은 $\lVert x - x'\rVert^2$입니다.
- PCA는 선형, 오토인코더는 비선형 압축이며 둘 다 복원 오차 최소화가 곧 분산 최대화입니다.
- 학습 루프: `zero_grad → backward → step`, 에폭마다 검증하고 최고 모델을 `state_dict`로 저장합니다.
- 희소 AE는 $\Omega(z)$(KL 또는 L1)를 더하고, 디노이징 AE는 손상된 입력으로 원본 $x$를 복원합니다.

## 느낀 점

학습 루프 순서를 슬라이드 한 장씩 쌓아 가며 본 덕분에, 앞으로 어떤 모델을 짜든 이 뼈대를 그대로 가져다 쓰면 된다는 감이 생겼습니다.

## 실습 코드 및 풀이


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

입력 이미지를 잠재 표현으로 압축하는 인코더와 이를 복원하는 디코더를 구현해 오토인코더를 학습합니다. 재구성 손실과 복원 결과를 비교하면서 비지도 표현 학습의 기본 흐름을 익힌다.

## 다음 회차: VAE

05회차의 VAE 개요와 원본 실습·풀이 노트북은 [05_vae.md](/ai504-05-vae/)에 정리했다.
