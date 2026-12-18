---
layout: post
title: "[AI506] 강의 10 — Community Detection"
date: 2023-04-05 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
---


- 원본: [AI506_10_community_detection.pdf](<../../original/AI506/pdfs/AI506_10_community_detection.pdf>)
- 페이지 수: 53
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

그래프 안에서 서로 조밀하게 연결된 노드 집단을 찾는 커뮤니티 탐지를 공부했다. 커뮤니티는 경계가 항상 명확하지 않으므로, 연결 구조와 분할 품질을 기준으로 결과를 해석해야 한다는 점을 메모했다.

---

## 강의자료 원문

### 페이지 1

> AI506: Data Mining
> and Search
> #10: Community Detection
> Kijung Shin
> KAIST AI & EE
> (kijungs@kaist.ac.kr)
>
> Many slides are borrowed from http://infolab.stanford.edu/~ullman/mmds/ch10n.pdf,
> and some of them are modified.

### 페이지 2

> Network Communities
> • Networks of tightly connected groups
> • Network communities:
> ◦ Sets of nodes with lots of
> connections inside and
> few to outside
> (the rest of the network)
>
>
>
>
> 2/53

### 페이지 3

> Twitter & Facebook
> • Discovering social circles, circles of trust:
>
>
>
>
> [McAuley, Leskovec: Discovering social circles in ego networks, 2012]
> 3/53

### 페이지 4

> Social Network Data
> • Zachary’s Karate club network:
> ◦ Observe social ties and rivalries in a university karate club
> ◦ During his observation, conflicts led the group to split
> ◦ Split could be explained by a minimum cut in the network
>
>
>
>
> 4/53

### 페이지 5

> Micro-Markets in Sponsored Search
> • Find micro-markets by partitioning the query-to-
> advertiser graph:
> query
>
>
>
>
> advertiser
>
> [Andersen, Lang: Communities from seed sets, 2006]
> 5/53

### 페이지 6

> Finding Network Communities
> • How to automatically find such densely connected
> groups of nodes?
> • How to extract groups?
> • Hierarchical methods:
> ◦ Top‐down and bottom‐up
> • Graph partitioning methods:
> ◦ Define “edge counting” metric
> – conductance, expansion, modularity,
> etc. – and optimize!
>
>
>
> 6/53

### 페이지 7

> Roadmap
> • Community Detection: Overview
> ◦ Girvan-Newman Algorithm <<
> ◦ Louvain Method
> ◦ Spectral Clustering
> • Overlapping Community Detection
> • Conclusions
>
>
>
>
> 7/53

### 페이지 8

> Method 1: Strength of Weak Ties
> • Edge betweenness: Number of
> shortest paths passing over the edge
> • Intuition: b=16
> b=7.5
>
>
>
>
> Edge strengths (call volume) Edge betweenness
> in a real network in a real network
> 8/53

### 페이지 9

> Method 1: Girvan-Newman
> • Divisive hierarchical clustering based on the notion
> of edge betweenness:
> ◦ Number of shortest paths passing through the edge
> • Girvan-Newman Algorithm:
> ▪ For undirected unweighted networks
> ◦ Repeat until no edges are left:
> ▪ Calculate betweenness of edges
> ▪ Remove edges with highest betweenness
> ◦ Connected components are communities
> ◦ Gives a hierarchical decomposition of the network
>
>
>
> 9/53

### 페이지 10

> Girvan-Newman: Example
>
> 12
> 1
>
> 33
> 49
>
>
>
>
> Need to re-compute
> betweenness at every step
> 10/53

### 페이지 11

> Girvan-Newman: Example
> Step 1: Step 2:
>
>
>
>
> Step 3: Hierarchical network decomposition:
>
>
>
>
> 11/53

### 페이지 12

> Girvan-Newman: Results
> • Zachary’s Karate club:
> Hierarchical decomposition
>
>
>
>
> 12/53

### 페이지 13

> How to select the number of clusters?
> • Modularity is useful for selecting the number of
> communities: Q
>
>
>
>
> Q  ∑s S [ (# edges within group s) –
> (expected # edges within group s) ]
> 13/53

### 페이지 14

> Modularity 𝑸
> • A measure of how well a network is partitioned
> into communities
> • Given a partitioning of the network into groups 𝒔  𝑺:
>
> Q  ∑s S [ (# edges within group s) –
> (expected # edges within group s) ]
> Need a null model!
>
>
>
>
> 14/53

### 페이지 15

> Null Model: Configuration Model
> • Given real 𝑮 on 𝒏 nodes and 𝒎 edges,
> construct rewired network 𝑮’
> i
> ◦ Same degree distribution but
> random connections
> j
> ◦ Consider 𝑮’ as a multigraph
> ◦ The expected number of edges between nodes
> 𝒌𝒋 𝒌𝒊 𝒌𝒋
> 𝒊 and 𝒋 of degrees 𝒌𝒊 and 𝒌𝒋 equals to: 𝒌𝒊 ⋅ =
> 𝟐𝒎 𝟐𝒎
> ◦ The expected number of edges in (multigraph) G’:
> 𝟏 𝒌𝒊 𝒌𝒋 𝟏 𝟏
> ◦ = σ𝒊∈𝑵 σ𝒋∈𝑵 = ⋅ σ 𝒌 σ𝒋∈𝑵 𝒌𝒋 =
> 𝟐 𝟐𝒎 𝟐 𝟐𝒎 𝒊∈𝑵 𝒊
> 𝟏
> ◦ = 𝟐𝒎 ⋅ 𝟐𝒎 = 𝒎 Note:
> 𝟒𝒎
> ෍ 𝑘𝑢 = 2𝑚
> 𝑢∈𝑁
> 15/53

### 페이지 16

> Modularity
> • Modularity of partitioning S of graph G:
> ◦ Q  ∑s S [ (# edges within group s) –
> (expected # edges within group s) ]
>
> 𝟏 𝒌𝒊 𝒌𝒋
> ◦ 𝑸 𝑮, 𝑺 = σ σ σ 𝑨𝒊𝒋 −
> 𝟐𝒎 𝒔∈𝑺 𝒊∈𝒔 𝒋∈𝒔 𝟐𝒎
>
> Normalizing cost.: -1<Q<1
>
> • Modularity values take range [−1,1]
> ◦ It is positive if the number of edges within
> groups exceeds the expected number
> ◦ 0.3-0.7<Q means significant community structure
>
>
> 16/53

### 페이지 17

> Roadmap
> • Community Detection: Overview
> ◦ Girvan-Newman Algorithm
> ◦ Louvain Method <<
> ◦ Spectral Clustering
> • Overlapping Community Detection
> • Conclusions
>
>
>
>
> 17/53

### 페이지 18

> Louvain: Overview
> • Idea: to identify communities by directly maximizing
> modularity
> Louvain Method [Blondel et al. 08]
> • Greedy algorithm for community detection
> • S1: Supports weighted graphs
> • S2: Provides hierarchical partitions
> • S3: Widely utilized to study large networks because
> ◦ Fast
> ◦ Rapid convergence properties
> ◦ High modularity output (i.e., “better communities”)
>
> 18/53

### 페이지 19

> Louvain: Overview (cont.)
> • Louvain algorithm greedily maximizes modularity
> • Each pass is made of 2 phases:
> ◦ Phase 1: Modularity is optimized by allowing only local
> changes of communities
> ◦ Phase 2: The identified communities are aggregated in
> order to build a new network of communities
> ◦ Go to Phase 1
>
>
>
>
> 19/53

### 페이지 20

> st
> Louvain: 1 Phase
> • Initialization: Put each node in a graph into a
> distinct community (one node per community)
> • Update: For each node 𝒊, the algorithm performs
> two calculations:
> ◦ Compute the modularity gain (𝚫𝑸) when putting node 𝑖
> into the community of some neighbor 𝒋
> ◦ Move node 𝑖 to a community of node 𝑗 that yields the
> largest gain (Δ𝑄)
> • The loop runs until no movement yields a gain
>
>
>
>
> 20/53

### 페이지 21

> st
> Louvain: 1 Phase (cont.)
>
>
>
>
> Modularity
> Optimization
>
>
>
>
> 21/53

### 페이지 22

> nd
> Louvain: 2 Phase
> • The partitions obtained in the first phase are
> contracted into super-nodes, and the network is
> created accordingly
> ◦ Super-nodes are connected if there is at least one edge
> between nodes of the corresponding partitions
> ◦ The weight of the edge between the two supernodes is
> the sum of the weights from all edges between their
> corresponding partitions
>
>
>
>
> Community
> Aggregation
>
> 22/53

### 페이지 23

> Louvain: Overview
>
> 1st phase 2nd phase
>
>
>
>
> 1st pass 2nd pass
>
>
>
>
> 23/53

### 페이지 24

> Louvain: Application
>
>
>
>
> 24/53

### 페이지 25

> Roadmap
> • Community Detection: Overview
> ◦ Girvan-Newman Algorithm
> ◦ Louvain Method
> ◦ Spectral Clustering <<
> • Overlapping Community Detection
> • Conclusions
>
>
>
>
> 25/53

### 페이지 26

> Graph Partitioning
> • Undirected graph 𝑮(𝑽, 𝑬): 1 5
>
> 2 6
> 4
> • Bi-partitioning task: 3
> ◦ Divide vertices into two disjoint groups 𝑨, 𝑩
>
> A 1 5 B
> 2 6
> 3 4
>
> • Questions:
> ◦ How can we define a “good” partition of 𝑮?
> ◦ How can we efficiently identify such a partition?
>
> 26/53

### 페이지 27

> Graph Partitioning
> • What makes a good partition?
> ◦ Maximize the number of within-group connections
> ◦ Minimize the number of between-group connections
>
>
>
> 5
> 1
>
> 2 6
> 4
> 3
>
>
> A B
> 27/53

### 페이지 28

> Graph Cuts
> • Express partitioning objectives as a function of
> the “edge cut” of the partition
> • Cut: Set of edges with only one vertex in a group:
>
>
>
>
> A 5 B
> 1
> cut(A,B) = 2
> 2 6
> 4
> 3
>
>
> 28/53

### 페이지 29

> Graph Cut Criterion
> • Criterion: Minimum-cut
> ◦ Minimize weight of connections between groups
> • Problem:
> ◦ Only considers external cluster connections
> ◦ Does not consider internal cluster connectivity
>
>
> Minimum cut
>
>
>
>
> 29/53

### 페이지 30

> Graph Cut Criteria
> • Criterion: Normalized-cut [Shi-Malik, ’97]
> ◦ Connectivity between groups relative to the density of
> each group
>
>
> ▪ 𝒗𝒐𝒍(𝑨): total weight of the edges with at least should be
> one endpoint in 𝑨: 𝒗𝒐𝒍 𝑨 = σ𝒊∈𝑨 𝒌𝒊 “balanced”
> to minimize
> ◼ Why use this criterion? 𝑛𝑐𝑢𝑡(𝐴, 𝐵)
> ◼ Produces more balanced partitions
>
> • How do we efficiently find a good partition?
> ◦ Problem: Computing optimal cut is NP-hard
>
>
> 30/53

### 페이지 31

> Spectral Partitioning
> • Use 𝒗𝟐 to partition the graph
> ◦ 𝑣2 : eigenvector corresponding to the second smallest eigen
> value of the Laplacian matrix
>
>
>
> Value of 𝒗𝟐
>
>
>
>
> Rank in 𝒗𝟐
> - What is the Laplacian matrix?
> - Why does its eigenvector matter? 31/53

### 페이지 32

> Laplacian Matrix
> • Adjacency matrix (A):
> ◦ 𝒏 × 𝒏 matrix
>
> ◦ 𝒂𝒊𝒋 = 𝟏 if edge between node 𝒊 and 𝒋
>
> 1 2 3 4 5 6
> 5 1 0 1 1 0 1 0
> 1
> 2 1 0 1 0 0 0
> 2 6
> 4 3 1 1 0 1 0 0
> 3 4 0 0 1 0 1 1
> 5 1 0 0 1 0 1
> 6 0 0 0 1 1 0
>
>
> 32/53

### 페이지 33

> Laplacian Matrix
> • Degree matrix (D):
> ◦ 𝒏 × 𝒏 matrix
> ◦ 𝒅𝒊𝒊 = degree of node i
>
> 1 2 3 4 5 6
>
> 5
> 1 3 0 0 0 0 0
> 1 2 0 2 0 0 0 0
> 2 6 3 0 0 3 0 0 0
> 4
> 3 4 0 0 0 3 0 0
> 5 0 0 0 0 3 0
> 6 0 0 0 0 0 2
>
>
>
> 33/53

### 페이지 34

> Laplacian Matrix
> • Laplacian matrix (L): 1 2 3 4 5 6
>
> ◦ n n symmetric matrix 1 3 -1 -1 0 -1 0
> 2 -1 2 -1 0 0 0
> 5 3 -1 -1 3 -1 0 0
> 1
> 2 4 0 0 -1 3 -1 -1
> 6
> 4
> 3 5 -1 0 0 -1 3 -1
> 6 0 0 0 -1 -1 2
>
> • Important properties: 𝑳 = 𝑫 − 𝑨
> ◦ Eigenvalues are non-negative real numbers
> ◦ Eigenvectors are real and orthogonal
> • What is trivial eigenpair?
> ◦ 𝒙 = (𝟏, … , 𝟏) then 𝑳 ⋅ 𝒙 = 𝟎 and so 𝝀 = 𝝀𝟏 = 𝟎
>
> 34/53

### 페이지 35

> λ2 of Laplacian Matrix
> • Smallest eigenvalue of L: 𝜆1 = 0
> • Corresponding eigenvector: 𝒗𝟏 = 1,1, … , 1 𝑇
> • 2nd smallest eigenvalue and corresponding eigenvector:
> 𝒙𝑻 𝑳𝒙 𝒙𝑻 𝑳𝒙
> 𝜆2 = min 𝑻 𝒗𝟐 = argmin 𝑻
> 𝒙 𝒙 𝒙 𝒙 𝒙 𝒙
> ◦ such that
> ▪the length of 𝑥 is 1: σ𝒏𝒊=𝟏 𝒙𝟐𝒊 = 𝟏
> ▪𝑥 is orthogonal to 𝑣1 : 𝒙𝑻 𝒗𝟏 = 𝒙𝑻 𝟏 = σ𝒏𝒊=𝟏 𝒙𝒊 = 𝟎
>
>
>
> 35/53

### 페이지 36

> λ2 of Laplacian Matrix
> 𝒙𝑻 𝑳𝒙
> 𝒗𝟐 = argmin 𝑻 = argmin 𝒙𝑻 𝑳𝒙
> 𝒙 𝒙 𝒙 𝒙
> 𝟐
> = argmin σ 𝒊,𝒋 ∈𝑬 𝒙𝒊 − 𝒙𝒋
> 𝒙
>
> ◦ such that
> ▪the length of 𝑥 is 1: σ𝒏𝒊=𝟏 𝒙𝟐𝒊 = 𝟏
> ▪𝑥 is orthogonal to 𝑣1 : 𝒙𝑻 𝒗𝟏 = 𝒙𝑻 𝟏 = σ𝒏𝒊=𝟏 𝒙𝒊 = 𝟎
>
> • Proof)
> ◦ 𝑥 𝑇 𝐿 𝑥 = σ𝑛𝑖,𝑗=1 𝐿𝑖𝑗 𝑥𝑖 𝑥𝑗 = σ𝑛𝑖,𝑗=1 𝐷𝑖𝑗 − 𝐴𝑖𝑗 𝑥𝑖 𝑥𝑗
> ◦ = σ𝑖 𝐷𝑖𝑖 𝑥𝑖2 − σ 𝑖,𝑗 ∈𝐸 2𝑥𝑖 𝑥𝑗
> 2 2 𝟐
> ◦ = σ 𝑖,𝑗 ∈𝐸(𝑥𝑖 + 𝑥𝑗 − 2𝑥𝑖 𝑥𝑗 ) = σ 𝒊,𝒋 ∈𝑬 𝒙𝒊 − 𝒙𝒋
> 36/53

### 페이지 37

> Spectral Partitioning
> • Use 𝒗𝟐 to partition the graph
> ◦ {𝑖 ∈ 𝑁: 𝑣2 𝑖 ≥ 0} vs {𝑖 ∈ 𝑁: 𝑣2 𝑖 < 0}
>
>
>
> Value of 𝒗𝟐
>
>
>
>
> Rank in 𝒗𝟐 37/53

### 페이지 38

> Why Does it Work?
> 𝒙𝑻 𝑳𝒙
> 𝒗𝟐 = argmin 𝑻 = argmin 𝒙𝑻 𝑳𝒙
> 𝒙 𝒙 𝒙 𝒙
> 𝟐
> = argmin σ 𝒊,𝒋 ∈𝑬 𝒙𝒊 − 𝒙𝒋
> 𝒙
>
>
> “Minimizing Cuts”
> ◦ such that
> ▪the length of 𝑥 is 1: σ𝒏𝒊=𝟏 𝒙𝟐𝒊 = 𝟏
> ▪𝑥 is orthogonal to 𝑣1 : 𝒙𝑻 𝒗𝟏 = 𝒙𝑻 𝟏 = σ𝒏𝒊=𝟏 𝒙𝒊 = 𝟎
>
> Balancing Partitions
> 38/53

### 페이지 39

> k-Way Spectral Clustering
> • How do we partition a graph into k clusters?
>
> • Two basic approaches:
> ◦ Recursive bi-partitioning [Hagen et al., ’92]
> ▪ Recursively apply bi-partitioning algorithm in a
> hierarchical divisive manner
> ▪ Disadvantages: Inefficient, unstable
> ◦ Cluster multiple eigenvectors [Shi-Malik, ’00]
> ▪ Build a reduced space from multiple eigenvectors
> ▪ Commonly used in recent papers
> ▪ A preferable approach…
>
>
> 39/53

### 페이지 40

> Roadmap
> • Community Detection: Overview
> ◦ Girvan-Newman Algorithm
> ◦ Louvain Method
> ◦ Spectral Clustering
> • Overlapping Community Detection <<
> • Conclusions
>
>
>
>
> 40/53

### 페이지 41

> Overlapping Communities
> • Communities in real-world graphs are overlapping
> Social communities
>
>
> Summer
> High school internship
>
>
> Stanford (Basketball)
>
>
>
>
> Stanford (Squash) Nodes: Facebook Users
> Edges: Friendships 41/53

### 페이지 42

> Overlapping Communities
> • Non-overlapping vs. overlapping communities
>
>
>
>
> 42/53

### 페이지 43

> How to Find?
> • Assumption:
> ◦ Graphs are generated from a community model
> B
> Generative A
> F
>
> model for D E
>
> networks C
> G
>
> H
>
>
> • Task:
> ◦ Given a graph, find the “best” community model
> B
> F
> A
> D E Generative
> C
> G model for
> H
> networks
>
> 43/53

### 페이지 44

> Community-Affiliation Graph
> Communities, C pA pB
> Model
> Memberships, M
>
> Nodes, V
>
> Model Network
> • Generative model B(V, C, M, {pc}) for graphs:
> ◦ Nodes V, Communities C, Memberships M
> ◦ Each community c has a single probability pc
> ◦ Later we fit the model to networks to detect communities
>
>
>
>
> 44/53

### 페이지 45

> AGM: Generative Process
> Communities, C pA pB
> Model
> Memberships, M
>
> Nodes, V
>
> Model Network
> • AGM generates the links: For each
> ◦ For each pair of nodes in community 𝑨,
> we connect them with prob. 𝒑𝑨
> ◦ The overall edge probability is:
> P(u, v) = 1 −  (1 − pc )
> cM u  M v
> 𝑴𝒖 … set of communities
> node 𝒖 belongs to
>
>
> If 𝒖, 𝒗 share no communities: 𝑷 𝒖, 𝒗 = 𝜺
> 45/53

### 페이지 46

> Detecting Communities
> • Detecting communities with AGM:
>
>
> B
> F
> A
> D E
> G
> C
> H
>
>
>
>
> Given a Graph 𝑮(𝑽, 𝑬), find the Model
> 1) Affiliation graph M
> 2) Number of communities C
> 3) Parameters pc
> 46/53

### 페이지 47

> Maximum Likelihood Estimation
> • Our goal: Find 𝚯 = 𝑩(𝑽, 𝑪, 𝑴, 𝒑𝑪 ) such that:
>
>
>
> arg max
> 
> P( 𝑮 | )
> • How do we find 𝑩(𝑽, 𝑪, 𝑴, 𝒑𝑪 ) that maximizes
> the likelihood?
> ◦ There is no nice way to do this.
> ◦ Fitting 𝑩(𝑽, 𝑪, 𝑴, 𝒑𝑪 ) is too hard,
> let’s change the model (so it is easier to fit)!
>
> 47/53

### 페이지 48

> From AGM to BigCLAM
> • Relaxation: Memberships have strengths
>
>
> 𝑭𝒖𝑨
>
> u v
>
>
> ◦ 𝑭𝒖𝑨 : The membership strength of node 𝒖
> to community 𝑨 (𝑭𝒖𝑨 = 𝟎: no membership)
> ◦ Each community 𝑨 links nodes independently:
> 𝑷𝑨 𝒖, 𝒗 = 𝟏 − 𝐞𝐱𝐩(−𝑭𝒖𝑨 ⋅ 𝑭𝒗𝑨 )
>
> 48/53

### 페이지 49

> Factor Matrix 𝑭
> • Community membership strength matrix 𝑭
> Communities
> Nodes
>
>
>
>  𝑷𝑨 𝒖, 𝒗 = 𝟏 − 𝐞𝐱𝐩(−𝑭𝒖𝑨 ⋅ 𝑭𝒗𝑨 )
> ▪ Probability of connection is
> proportional to the product of
> strengths
> ▪ Notice: If one node doesn’t belong to the
> 𝑭= community (𝐹𝑢𝐶 = 0) then 𝑷(𝒖, 𝒗) = 𝟎
>  Prob. that at least one common
> community 𝑪 links the nodes:
> j
>
>
>
>
> ▪ 𝑷 𝒖, 𝒗 = 𝟏 − ς𝑪 𝟏 − 𝑷𝑪 𝒖, 𝒗
> 𝑭𝒖 … vector of
> 𝑭𝒗𝑨 … community
> strength of 𝒖’s membership
> membership to 𝑨 strengths of 𝒖 49/53

### 페이지 50

> From AGM to BigCLAM
> • Community 𝑨 links nodes 𝒖, 𝒗 independently:
> 𝑷𝑨 𝒖, 𝒗 = 𝟏 − 𝐞𝐱𝐩(−𝑭𝒖𝑨 ⋅ 𝑭𝒗𝑨 )
> • Then prob. at least one common 𝑪 links them:
> 𝑷 𝒖, 𝒗 = 𝟏 − ς𝑪 𝟏 − 𝑷𝑪 𝒖, 𝒗
> = 𝟏 − 𝐞𝐱𝐩(− σ𝑪 𝑭𝒖𝑪 ⋅ 𝑭𝒗𝑪 )
> = 𝟏 − 𝐞𝐱𝐩(−𝑭𝒖 ⋅ 𝑭𝑻𝒗 )
> • Example 𝑭 matrix:
> 𝑭𝒖 : 0 1.2 0 0.2 Then: 𝑭𝒖 ⋅ 𝑭𝑻𝒗 = 𝟎. 𝟏𝟔
> And: 𝑷 𝒖, 𝒗 = 𝟏 − 𝒆𝒙𝒑 −𝟎. 𝟏𝟔 = 𝟎. 𝟏𝟒
> 𝑭𝒗 : 0.5 0 0 0.8
> But: 𝑷 𝒖, 𝒘 = 𝟎. 𝟖𝟖
> 𝑭𝒘 : 0 1.8 1 0 𝑷 𝒗, 𝒘 = 𝟎
> Node community
> membership strengths 50/53

### 페이지 51

> BigCLAM: How to find F
> • Task: Given a network 𝑮(𝑽, 𝑬), estimate 𝑭
> ◦ Find 𝑭 that maximizes the likelihood:
> 𝒂𝒓𝒈 𝒎𝒂𝒙𝑭 ෑ 𝑷(𝒖, 𝒗) ෑ (𝟏 − 𝑷 𝒖, 𝒗 )
> (𝒖,𝒗)∈𝑬 𝒖,𝒗 ∉𝑬
> ▪ where: 𝑷(𝒖, 𝒗) = 𝟏 − 𝐞𝐱𝐩(−𝑭𝒖 ⋅ 𝑭𝑻𝒗 )
> ▪ Many times we take the logarithm of the likelihood,
> and call it log-likelihood: 𝒍 𝑭 = 𝐥𝐨𝐠 𝑷(𝑮|𝑭)
> • Goal: Find 𝑭 that maximizes 𝒍(𝑭):
>
>
>
> • Main idea: Coordinate gradient ascent
> ◦ Update 𝐹 row by row, while fixing the others 51/53

### 페이지 52

> Roadmap
> • Community Detection: Overview
> ◦ Girvan-Newman Algorithm
> ◦ Louvain Method
> ◦ Spectral Clustering
> • Overlapping Community Detection
> • Conclusions <<
>
>
>
>
> 52/53

### 페이지 53

> Conclusions
> • Network communities:
> ◦ Sets of nodes with lots of connections inside and
> few to outside (the rest of the network)
> • Community detection:
> ◦ To find such densely connected groups of nodes
> • Community detection methods:
> ◦ Hierarchical methods: Girvan Newman & Louvain Method
> ◦ Graph partitioning methods: spectral clustering
> ◦ Overlapping community detection methods: BigCLAM
>
>
>
>
> 53/53
