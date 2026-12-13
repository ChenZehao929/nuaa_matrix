# 第 2 单元答案底稿：基、子空间、内积与正交化

## 来源与范围

- **教材**：戴华《矩阵论》第 1 章 1.3–1.6；教材印刷第 13–40 页，约对应 PDF 第 20–47 页；相关习题在印刷第 41–43 页（PDF 约第 48–50 页）。
- **课件**：《矩阵论1》幻灯片第 45–50、51–73、74–78、79–107 页。
- **历年试卷**：试卷汇编 PDF 第 55 页（2008 年）、第 63 页（2008 年答案）、第 107 页（2012 年）。
- **知识点 PNG**：正文从第 3 章开始，本单元不引用；定义、定理和证明回查教材。

## 1. 为什么基给出唯一坐标？

### 最小提示

生成性负责“至少有一个表示”，线性无关负责“至多有一个表示”。

### 解题思路

假设同一向量有两种基表示，把两式相减，利用基的线性无关性。

### 完整解答

设
\[
\alpha=\sum_{i=1}^n x_i\varepsilon_i=\sum_{i=1}^n y_i\varepsilon_i.
\]
因为 $\varepsilon_1,\ldots,\varepsilon_n$ 是线性无关组，
\[
\sum_{i=1}^n(x_i-y_i)\varepsilon_i=0
\]
只能推出 $x_i-y_i=0$（$i=1,\ldots,n$）。因此 $x_i=y_i$，坐标唯一。存在性来自基生成 $V$。

## 2. 换基计算

### 最小提示

把新基向量按列写入旧基坐标矩阵 $T$，然后使用 $[\alpha]_{\varepsilon'}=T^{-1}[\alpha]_{\varepsilon}$。

### 解题思路

旧基取标准基，新基为 $(1,1)^{\mathsf T},(1,-1)^{\mathsf T}$，所以
\[
T=\begin{bmatrix}1&1\\1&-1\end{bmatrix},\qquad
T^{-1}=\frac12\begin{bmatrix}1&1\\1&-1\end{bmatrix}.
\]

### 完整解答

\[
[\alpha]_{\varepsilon'}=T^{-1}[\alpha]_{\varepsilon}
=\frac12\begin{bmatrix}1&1\\1&-1\end{bmatrix}
\begin{bmatrix}3\\1\end{bmatrix}
=\begin{bmatrix}2\\1\end{bmatrix}.
\]
回代检查：
\[
2\begin{bmatrix}1\\1\end{bmatrix}+1\begin{bmatrix}1\\-1\end{bmatrix}
=\begin{bmatrix}3\\1\end{bmatrix}.
\]

## 3. 直和判别

### 最小提示

比较零向量的分解；反向比较同一向量的两种分解。

### 解题思路

证明两边：唯一分解 $\Rightarrow$ 交集为零；交集为零 $\Rightarrow$ 分解唯一。

### 完整解答

若 $V_1+V_2$ 是直和，取 $\alpha\in V_1\cap V_2$。因为 $\alpha\in V_1$ 且 $-\alpha\in V_2$，有
\[
0=\alpha+(-\alpha).
\]
零向量的分解唯一，而显然也有 $0=0+0$，故 $\alpha=0$。所以 $V_1\cap V_2=\{0\}$。

反之，若 $V_1\cap V_2=\{0\}$，设
\[
\alpha_1+\alpha_2=\beta_1+\beta_2,\qquad
\alpha_1,\beta_1\in V_1,\quad \alpha_2,\beta_2\in V_2.
\]
移项得
\[
\alpha_1-\beta_1=-(\alpha_2-\beta_2).
\]
左边属于 $V_1$，右边属于 $V_2$，所以它属于交集，只能等于 0。于是 $\alpha_1=\beta_1$ 且 $\alpha_2=\beta_2$，分解唯一。

## 4. 线性映射是否保持维数？

### 最小提示

区分“线性映射”和“同构”。

### 解题思路

给出一个线性但非双射的反例。

### 完整解答

不一定。零映射
\[
\sigma:\mathbb R^2\to\mathbb R,\qquad \sigma(x)=0
\]
满足线性性，但 $\dim\mathbb R^2=2$、$\dim\mathbb R=1$。只有当线性映射同时是单射和满射，即为同构时，有限维空间的维数才相同。

## 5. Gram–Schmidt 正交化

### 最小提示

\[
\varepsilon_1=\frac{\alpha_1}{\|\alpha_1\|},\qquad
\beta_2=\alpha_2-(\alpha_2,\varepsilon_1)\varepsilon_1,qquad
\varepsilon_2=\frac{\beta_2}{\|\beta_2\|}.
\]

### 解题思路

先算第一向量的范数，再计算第二向量在第一标准正交方向上的投影并减去。

### 完整解答

\[
\alpha_1=\begin{bmatrix}1\\1\\0\end{bmatrix},\quad
\alpha_2=\begin{bmatrix}1\\0\\1\end{bmatrix}.
\]
有
\[
\|\alpha_1\|=\sqrt2,\qquad
\varepsilon_1=\frac1{\sqrt2}\begin{bmatrix}1\\1\\0\end{bmatrix}.
\]
进一步
\[
(\alpha_2,\varepsilon_1)=\frac1{\sqrt2},
\]
所以
\[
\beta_2=\alpha_2-\frac1{\sqrt2}\varepsilon_1
=\begin{bmatrix}1\\0\\1\end{bmatrix}-\frac12\begin{bmatrix}1\\1\\0\end{bmatrix}
=\frac12\begin{bmatrix}1\\-1\\2\end{bmatrix}.
\]
\[
\|\beta_2\|=\frac{\sqrt6}{2},\qquad
\varepsilon_2=\frac1{\sqrt6}\begin{bmatrix}1\\-1\\2\end{bmatrix}.
\]
验证 $(\varepsilon_1,\varepsilon_2)=0$ 且两者范数均为 1。若扩充到 $\mathbb R^3$，可取
\[
\varepsilon_3=\frac1{\sqrt3}\begin{bmatrix}1\\-1\\-1\end{bmatrix},
\]
其与前两者正交且范数为 1。

## 6. 直和综合题

### 最小提示

用 $V_1\cap V_2=\{0\}$ 与维数公式，或直接按坐标拆分。

### 解题思路

$V_1$ 是 $xy$ 平面，$V_2$ 是 $z$ 轴；交集只有零向量，且维数之和为 3。

### 完整解答

\[
V_1=\operatorname{span}\left\{\begin{bmatrix}1\\0\\0\end{bmatrix},\begin{bmatrix}0\\1\\0\end{bmatrix}\right\},
\quad
V_2=\operatorname{span}\left\{\begin{bmatrix}0\\0\\1\end{bmatrix}\right\}.
\]
显然 $V_1\cap V_2=\{0\}$，且
\[
\dim V_1+\dim V_2=2+1=3=\dim\mathbb R^3.
\]
因此
\[
\mathbb R^3=V_1\oplus V_2.
\]
任意 $x=(x_1,x_2,x_3)^{\mathsf T}$ 的唯一分解为
\[
x=\begin{bmatrix}x_1\\x_2\\0\end{bmatrix}
+\begin{bmatrix}0\\0\\x_3\end{bmatrix},
\]
第一项属于 $V_1$，第二项属于 $V_2$。

## 完成后自检

- 是否能解释换基矩阵的列和坐标变换方向？
- 是否能用交集为零判断直和，而不是把“和”直接写成“直和”？
- 是否在 Gram–Schmidt 中写出投影、残差、范数和归一化？
- 错误归类：概念 / 条件 / 计算 / 表达。
