---
layout: post
title: "[AI504] 오토인코더와 잠재 표현"

description: "인코더와 디코더가 입력을 잠재 표현으로 압축하고 다시 복원하는 오토인코더의 구조를 공부했다. 재구성 결과와 잠재 공간을 살펴보며, 압축 표현이 데이터의 중요한 특징을 담도록 학습된다는 점을 정리했다."
date: 2023-09-27 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-ai504/04_autoencoders_p003.png
---

## 먼저 보는 핵심

인코더와 디코더가 입력을 잠재 표현으로 압축하고 다시 복원하는 오토인코더의 구조를 공부했다. 재구성 결과와 잠재 공간을 살펴보며, 압축 표현이 데이터의 중요한 특징을 담도록 학습된다는 점을 정리했다.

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

입력 이미지를 잠재 표현으로 압축하는 인코더와 이를 복원하는 디코더를 구현해 오토인코더를 학습한다. 재구성 손실과 복원 결과를 비교하면서 비지도 표현 학습의 기본 흐름을 익힌다.

## 다음 회차: VAE

05회차의 VAE 개요와 원본 실습·풀이 노트북은 [05_vae.md](/ai504-05-vae/)에 정리했다.
