# 第 3 日答案底稿：线性映射与矩阵表示

教材依据：第 1 章习题 11、12、14，印刷第 42 页 / PDF 第 49 页；第 2 章 2.1，印刷第 45–54 页 / PDF 第 52–61 页。课件：《矩阵论1》第 45–50 张；《矩阵论2》第 3–15 张。真题：2016–2017 学年第 1 学期（2016 级），2017 年 1 月 5 日试卷，汇编 PDF 第 2 页前两问，各 5 分。

本底稿与 HTML 的题面、最小提示、解题思路、完整解答由同一内容生成。讲义制作和课程登记不代表学习者已掌握。

## 第一节：第 1 章三道教材题

### 基础题 1｜教材第 1 章习题 11：列向量的坐标

在 $\mathbb R^4$ 中，求 $\alpha=(1,2,1,1)^{\mathsf T}$ 在下列有序基下的坐标：

$$\begin{aligned}
\alpha_1&=(1,1,1,1)^{\mathsf T},&\alpha_2&=(1,1,-1,-1)^{\mathsf T},\\
\alpha_3&=(1,-1,1,-1)^{\mathsf T},&\alpha_4&=(1,-1,-1,1)^{\mathsf T}.
\end{aligned}$$

#### 最小提示

坐标就是线性组合的系数。先列 $\alpha=c_1\alpha_1+c_2\alpha_2+c_3\alpha_3+c_4\alpha_4$。

#### 解题思路

通用方法是把四个基向量按列放进 $E$，解 $Ec=\alpha$。本题四列两两正交且各自平方长度为 4，因此用内积取系数更省计算。

#### 完整解答

**步骤 1：列坐标方程。**令 $E=(\alpha_1,\alpha_2,\alpha_3,\alpha_4)$。求坐标即解 $Ec=\alpha$，而非计算 $E\alpha$。

**步骤 2：利用本题的正交结构。**因 $E^{\mathsf T}E=4I_4$，左乘 $E^{\mathsf T}$ 得

$$c=\frac14E^{\mathsf T}\alpha
=\frac14\begin{bmatrix}1+2+1+1\\1+2-1-1\\1-2+1-1\\1-2-1+1\end{bmatrix}
=\begin{bmatrix}5/4\\1/4\\-1/4\\-1/4\end{bmatrix}.$$

**步骤 3：回代。**$\frac54\alpha_1+\frac14\alpha_2-\frac14\alpha_3-\frac14\alpha_4=(1,2,1,1)^{\mathsf T}$，与题面一致。

**方法边界：**$\frac14E^{\mathsf T}$ 只因本题 $E^{\mathsf T}E=4I$ 才等于 $E^{-1}$；一般基仍应解方程，不能直接对所有基套用内积公式。

### 基础题 2｜教材第 1 章习题 12：矩阵也是向量

在 $\mathbb R^{2\times2}$ 中，求矩阵 $M=\begin{bmatrix}1&2\\-2&0\end{bmatrix}$ 在有序基 $(\alpha_1,\alpha_2,\alpha_3,\alpha_4)$ 下的坐标，其中

$$\begin{aligned}
\alpha_1&=\begin{bmatrix}1&1\\1&1\end{bmatrix},&\alpha_2&=\begin{bmatrix}1&1\\0&1\end{bmatrix},\\
\alpha_3&=\begin{bmatrix}1&1\\1&0\end{bmatrix},&\alpha_4&=\begin{bmatrix}1&0\\1&1\end{bmatrix}.
\end{aligned}$$

教材用 $A$ 表示待求坐标的矩阵；这里改记为 $M$，以免与后文表示矩阵 $A$ 混淆。

#### 最小提示

写 $M=\sum_{i=1}^4c_i\alpha_i$，比较四个位置的元素。坐标列有四个分量。

#### 解题思路

虽然每个对象长成 $2\times2$ 矩阵，基仍有四个元素。把矩阵等式变成四个标量方程，再用“总和减去某一项”的结构求系数。

#### 完整解答

**步骤 1：逐元素比较。**

$$\begin{cases}
c_1+c_2+c_3+c_4=1,\\
c_1+c_2+c_3=2,\\
c_1+c_3+c_4=-2,\\
c_1+c_2+c_4=0.
\end{cases}$$

**步骤 2：消元。**第一式减第二式得 $c_4=-1$。代入后得到 $c_1+c_3=-1$、$c_1+c_2=1$。再代回第二式：$c_1+(1-c_1)+(-1-c_1)=2$，故 $c_1=-2$。

$$[M]_{\alpha}=\begin{bmatrix}-2\\3\\1\\-1\end{bmatrix}.$$

**步骤 3：回代检查。**

$$-2\alpha_1+3\alpha_2+\alpha_3-\alpha_4
=\begin{bmatrix}-2+3+1-1&-2+3+1\\-2+1-1&-2+3-1\end{bmatrix}
=\begin{bmatrix}1&2\\-2&0\end{bmatrix}.$$

**连接今天：**以后计算“矩阵空间上的线性映射”时，也先求每个基矩阵的像，再像本题一样求像的四维坐标；不能把对象本身的行列数误当成空间维数。

### 基础题 3｜教材第 1 章习题 14：过渡矩阵的方向

在 $\mathbb R^4$ 中，从标准基 $\alpha=(e_1,e_2,e_3,e_4)$ 到基 $\beta=(\beta_1,\beta_2,\beta_3,\beta_4)$，其中

$$\begin{aligned}
\beta_1&=(2,1,-1,1)^{\mathsf T},&\beta_2&=(0,3,1,0)^{\mathsf T},\\
\beta_3&=(5,3,2,1)^{\mathsf T},&\beta_4&=(6,6,1,3)^{\mathsf T},
\end{aligned}$$

（1）求过渡矩阵；（2）求任意向量 $\xi=(x_1,x_2,x_3,x_4)^{\mathsf T}$ 在基 $\beta$ 下的坐标；（3）求一个非零向量，使它在两组基下有相同坐标。

#### 最小提示

先写 $\beta=\alpha S$，由新基向量的旧坐标组成 $S$。若新坐标为 $c$，则旧坐标 $x=Sc$。最后一问令 $c=x$。

#### 解题思路

第一问按列抄出四个新基。第二问解 $Sc=x$，可先用第 4 行消去 $c_1$，再用第 1 行求 $c_3$。第三问解 $(S-I)x=0$，并取非零解。

#### 完整解答

**（1）过渡矩阵。**按教材约定“从基 $\alpha$ 到基 $\beta$”的过渡矩阵满足 $\beta=\alpha S$，故

$$S=\begin{bmatrix}2&0&5&6\\1&3&3&6\\-1&1&2&1\\1&0&1&3\end{bmatrix}.$$

**（2）坐标变换。**令 $c=[\xi]_{\beta}$，则 $Sc=x$。四行方程为

$$\begin{cases}
2c_1+5c_3+6c_4=x_1,\\c_1+3c_2+3c_3+6c_4=x_2,\\
-c_1+c_2+2c_3+c_4=x_3,\\c_1+c_3+3c_4=x_4.
\end{cases}$$

第 4 式给出 $c_1=x_4-c_3-3c_4$；代入第 1 式得 $3c_3=x_1-2x_4$。代入第 3、2 式分别得

$$\begin{aligned}
c_2+4c_4&=x_3+x_4-3c_3,\\
3c_2+3c_4&=x_2-x_4-2c_3.
\end{aligned}$$

第一式乘 3 再减第二式，可解出 $c_4$，继而求出其余系数：

$$[\xi]_{\beta}=\frac1{27}\begin{bmatrix}
12x_1+9x_2-27x_3-33x_4\\
x_1+12x_2-9x_3-23x_4\\
9x_1-18x_4\\
-7x_1-3x_2+9x_3+26x_4
\end{bmatrix}.$$

这等价于 $[\xi]_{\beta}=S^{-1}x$。代回 $Sc=x$ 四式可验证结果。注意过渡矩阵是 $S$，从旧坐标求新坐标用的却是 $S^{-1}$。

**（3）两套坐标相同。**要求 $x=c$，所以 $(S-I)x=0$。其行最简形为

$$\operatorname{rref}(S-I)=\begin{bmatrix}1&0&0&1\\0&1&0&1\\0&0&1&1\\0&0&0&0\end{bmatrix}.$$

因此可取 $x=(1,1,1,-1)^{\mathsf T}$，对应非零向量 $\xi=(1,1,1,-1)^{\mathsf T}$。检查：$\beta_1+\beta_2+\beta_3-\beta_4=(1,1,1,-1)^{\mathsf T}$，确实两套坐标都是 $(1,1,1,-1)^{\mathsf T}$。

## 八道课后问答

### 1. 概念与证明：为什么基像能确定整个映射？（lesson03-q01）

设 $\varepsilon_1,\ldots,\varepsilon_n$ 是 $V_1$ 的一组基，两个线性映射 $\mathcal A,\mathcal B:V_1\to V_2$ 在每个基向量上相同。证明它们相等；再说明给基像时，目标向量是否必须线性无关。

#### 最小提示

取任意 $v=\sum x_i\varepsilon_i$，对两个映射分别使用线性性。

#### 解题思路

比较任意输入的像，证明处处相等。再用零映射检验“基像必须无关”这一说法。

#### 完整解答

对任意 $v=\sum x_i\varepsilon_i$，有 $\mathcal A(v)=\sum x_i\mathcal A(\varepsilon_i)=\sum x_i\mathcal B(\varepsilon_i)=\mathcal B(v)$，故 $\mathcal A=\mathcal B$。目标基像组可以任意选，不必无关；全部为 0 时得到零映射。唯一性依赖输入是基及两个映射都线性。

### 2. 计算：标准基下的矩形矩阵（lesson03-q02）

设 $\mathcal T:\mathbb R^2\to\mathbb R^3$，$\mathcal T((s,t)^{\mathsf T})=(s+2t,2s-t,3s)^{\mathsf T}$。求两端标准基下的矩阵，并计算 $\mathcal T((2,-1)^{\mathsf T})$。

#### 最小提示

先预判尺寸 $3\times2$，再算 $\mathcal T(e_1)$、$\mathcal T(e_2)$。

#### 解题思路

每个基像已用目标标准基分量给出，因此直接作为列排列；矩阵乘输入坐标后，再代原公式核对。

#### 完整解答

$$\mathcal T(e_1)=\begin{bmatrix}1\\2\\3\end{bmatrix},\quad \mathcal T(e_2)=\begin{bmatrix}2\\-1\\0\end{bmatrix},\quad A=\begin{bmatrix}1&2\\2&-1\\3&0\end{bmatrix}.$$

$$A\begin{bmatrix}2\\-1\end{bmatrix}=\begin{bmatrix}0\\5\\6\end{bmatrix}.$$

矩阵尺寸是 $3\times2$；按列排列基像后，直接代入也得 $(2-2,4+1,6)^{\mathsf T}=(0,5,6)^{\mathsf T}$。

### 3. 计算：非标准目标基不能直接抄分量（lesson03-q03）

取输入标准基、目标基 $\eta_1=(1,1)^{\mathsf T}$、$\eta_2=(1,-1)^{\mathsf T}$。已知 $\mathcal T(e_1)=(3,1)^{\mathsf T}$、$\mathcal T(e_2)=(1,3)^{\mathsf T}$。求表示矩阵，以及 $v=(1,2)^{\mathsf T}$ 的像在目标基下的坐标与实际向量。

#### 最小提示

先分别解 $c_1\eta_1+c_2\eta_2=\mathcal T(e_i)$。输出坐标与实际向量需分别写出。

#### 解题思路

把两次二元方程的解作为两列；乘 $(1,2)^{\mathsf T}$；最后还原成 $\eta_1,\eta_2$ 的线性组合。

#### 完整解答

第一列满足 $c_1+c_2=3,c_1-c_2=1$，所以 $(c_1,c_2)=(2,1)$。第二列满足 $d_1+d_2=1,d_1-d_2=3$，所以 $(d_1,d_2)=(2,-1)$。

$$A=\begin{bmatrix}2&2\\1&-1\end{bmatrix},\qquad [\mathcal T(v)]_{\eta}=A\begin{bmatrix}1\\2\end{bmatrix}=\begin{bmatrix}6\\-1\end{bmatrix}.$$

实际向量 $\mathcal T(v)=6\eta_1-\eta_2=(5,7)^{\mathsf T}$。检查：$(3,1)^{\mathsf T}+2(1,3)^{\mathsf T}=(5,7)^{\mathsf T}$。因此目标坐标是 $(6,-1)^{\mathsf T}$，不能直接写作实际输出 $(6,-1)^{\mathsf T}$。

### 4. 证明与辨析：单射到底用在哪个方向？（lesson03-q04）

证明“原组相关 ⇒ 像组相关”。再判断：（a）像组无关 ⇒ 原组无关，是否需要单射？（b）要保证每个原无关组的像都无关，是否需要单射？写出理由。

#### 最小提示

相关性从一组不全为零的系数出发。区分“原组 → 像组”和“像组 → 原组”。

#### 解题思路

前两问把原组的线性关系送入映射即可；最后一问从像的零线性组合返回原空间时，才需要单射。

#### 完整解答

原组相关，故存在不全为零的 $k_i$ 使 $\sum k_i u_i=0$。线性性给出 $\sum k_i\mathcal A(u_i)=\mathcal A(0)=0$，同一组系数证明像组相关，不要求单射。

（a）不需要。若 $\sum k_i u_i=0$，则 $\sum k_i\mathcal A(u_i)=0$。由像组无关，所有系数为零，所以原组无关。

（b）需要且充分。若 $\mathcal A$ 单射、原组无关，且 $\sum k_i\mathcal A(u_i)=0$，则 $\mathcal A(\sum k_i u_i)=\mathcal A(0)$；由单射得到 $\sum k_i u_i=0$，再由原组无关得所有系数为零。反之，非单射时存在 $w\ne0$ 但 $\mathcal A(w)=0$，无关组 $(w)$ 的像组 $(0)$ 相关。

### 5. 计算与推导：一般换基公式（lesson03-q05）

旧基下的矩阵和过渡矩阵为

$$A=\begin{bmatrix}1&2\\0&1\end{bmatrix},\quad P=\begin{bmatrix}1&1\\0&1\end{bmatrix},\quad Q=\begin{bmatrix}1&0\\1&1\end{bmatrix}.$$

约定 $\varepsilon'=\varepsilon Q$、$\eta'=\eta P$。先说明 $x,x',y,y'$ 的关系，推导并计算新矩阵 $B$。为何不能直接用 $P^{-1}AP$？

#### 最小提示

从新输入坐标出发，路径为 $x\prime\to x\to y\to y\prime$，依次乘 $Q,A,P^{-1}$。

#### 解题思路

用 $x=Qx\prime$、$y=Ax$、$y=Py\prime$ 消去旧坐标；先算 $AQ$ 再左乘 $P^{-1}$。用两端新基不同解释为何不是相似公式。

#### 完整解答

$$y'=P^{-1}y=P^{-1}Ax=P^{-1}AQx',\qquad B=P^{-1}AQ.$$

这里 $x,x'$ 是输入的旧、新坐标，$y,y'$ 是输出的旧、新坐标。

$$P^{-1}=\begin{bmatrix}1&-1\\0&1\end{bmatrix},\quad AQ=\begin{bmatrix}3&2\\1&1\end{bmatrix},\quad B=\begin{bmatrix}2&1\\1&1\end{bmatrix}.$$

检查：$PB=\begin{bmatrix}3&2\\1&1\end{bmatrix}=AQ$。$Q$ 处理输入换基，$P$ 处理输出换基，一般不相同。只有同一空间上的变换两端使用同一套旧、新基时，才有 $Q=P$ 并得到 $P^{-1}AP$。

### 6. 综合：多项式求导也用同一算法（lesson03-q06）

对 $D:\mathbb R[x]_4\to\mathbb R[x]_3$，$D(f)=f\prime$，在基 $(1,x,x^2,x^3)$ 与 $(1,x,x^2)$ 下求矩阵，并计算 $D(2-x+3x^2+x^3)$。解释第一列为何全零。

#### 最小提示

定义域维数 4、目标维数 3；按四个输入基逐个求导。

#### 解题思路

把 $0,1,2x,3x^2$ 分别转成目标基坐标作为列，再乘输入多项式的系数列，还原多项式。

#### 完整解答

基像分别是 $0,1,2x,3x^2$；第一列全零来自 $D(1)=0$。

$$[D]=\begin{bmatrix}0&1&0&0\\0&0&2&0\\0&0&0&3\end{bmatrix},\qquad [f]_{\varepsilon}=\begin{bmatrix}2\\-1\\3\\1\end{bmatrix}.$$

$$[D(f)]_{\eta}=[D][f]_{\varepsilon}=\begin{bmatrix}-1\\6\\3\end{bmatrix}.$$

所以 $D(f)=-1+6x+3x^2$，与直接求导相同。矩阵 $3\times4$ 正好把四维输入坐标变为三维输出坐标；$\mathbb R[x]_4$ 中多项式的次数小于 4。

### 7. 辨析：过零点就一定线性吗？（lesson03-q07）

判断 $F,G,H:\mathbb R\to\mathbb R$ 是否线性：$F(x)=2x$，$G(x)=2x+1$，$H(x)=x^2$。不能只给结论；对线性的验证定义，对非线性的给反例。

#### 最小提示

非零的 $G(0)$ 足以否定；对 $H$ 试加法性。

#### 解题思路

分别验证 $F$ 的加法和数乘；另外两个只需找到违反必要条件或定义的具体输入。

#### 完整解答

$F$ 线性：$F(u+v)=2u+2v=F(u)+F(v)$，$F(ku)=2ku=kF(u)$，对任意 $u,v,k\in\mathbb R$ 成立。$G$ 非线性，因 $G(0)=1\ne0$。$H$ 虽有 $H(0)=0$，但 $H(1+1)=4\ne2=H(1)+H(1)$，故非线性。过零点是必要条件，不是充分条件。

### 8. 历年题：先求基像，再转成题给基的坐标（lesson03-q08）

**实际题面（本日部分）：**2016 级试卷，2016–2017 学年第 1 学期，考试日期 2017 年 1 月 5 日；汇编 PDF 第 2 页第二大题的前两问，各 5 分。设 $\mathbb R^3$ 上线性变换

$$\sigma\!\left(\begin{bmatrix}x_1\\x_2\\x_3\end{bmatrix}\right)=\begin{bmatrix}x_3\\-2x_1+x_2+a x_3\\x_1\end{bmatrix}.$$

取基 $\varepsilon_1=(1,0,0)^{\mathsf T}$、$\varepsilon_2=(1,1,0)^{\mathsf T}$、$\varepsilon_3=(1,1,1)^{\mathsf T}$。（1）求三个基向量的像；（2）求 $\sigma$ 在此基下的矩阵。原题后两问为特征值和对角化，不在本日练习范围。

#### 最小提示

先分别代入三个基向量。对任意 $(u,v,w)^{\mathsf T}$，解它在题给基下的坐标；不要把基像的标准分量直接排成答案。

#### 解题思路

用 $c_1\varepsilon_1+c_2\varepsilon_2+c_3\varepsilon_3=(u,v,w)^{\mathsf T}$ 得通用坐标公式，再逐列作用于三个基像。

#### 完整解答

**（1）求基像。**

$$\begin{aligned}
\sigma(\varepsilon_1)&=(0,-2,1)^{\mathsf T},\\
\sigma(\varepsilon_2)&=(0,-1,1)^{\mathsf T},\\
\sigma(\varepsilon_3)&=(1,a-1,1)^{\mathsf T}.
\end{aligned}$$

**（2）先求通用坐标转换。**展开线性组合得到 $(u,v,w)=(c_1+c_2+c_3,c_2+c_3,c_3)$，从末行向上解得

$$[(u,v,w)^{\mathsf T}]_{\varepsilon}=(u-v,v-w,w)^{\mathsf T}.$$

因此三个基像的坐标依次为 $(2,-3,1)^{\mathsf T}$、$(1,-2,1)^{\mathsf T}$、$(2-a,a-2,1)^{\mathsf T}$，按列排列：

$$A=\begin{bmatrix}2&1&2-a\\-3&-2&a-2\\1&1&1\end{bmatrix}.$$

**检查一列：**$2\varepsilon_1-3\varepsilon_2+\varepsilon_3=(0,-2,1)^{\mathsf T}=\sigma(\varepsilon_1)$。一般检查可令 $E=(\varepsilon_1,\varepsilon_2,\varepsilon_3)$，验证 $EA=(\sigma(\varepsilon_1),\sigma(\varepsilon_2),\sigma(\varepsilon_3))$。结果与原卷评分答案一致。
