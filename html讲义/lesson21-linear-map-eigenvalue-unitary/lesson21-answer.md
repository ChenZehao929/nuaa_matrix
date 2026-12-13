# 第 21 单元 · Ch2 期末复习 · 答案底稿

对应讲义：`lesson21.html`。8 道题按“最小提示 → 解题思路 → 完整解答”三层组织，与讲义的 8 个折叠问答一一对应。来源：戴华《矩阵论》第 2 章、课件《矩阵论2》、2008 年 A 卷（试卷汇编 PDF 第 62–63、55–56 页）。

---

## 第 1 题（概念）

**最小提示**：检查零向量、加法保持、数乘保持，任一条失败即不线性。

**解题思路**：先算 $\mathscr T(0)$；再取两个具体向量比较 $\mathscr T(\alpha+\beta)$ 与 $\mathscr T(\alpha)+\mathscr T(\beta)$；也可观察分量是否为一次齐次式。

**完整解答**：$\mathscr T(0,0)^{\mathsf T}=(0,0)^{\mathsf T}$，零向量这一条通过。但取 $\alpha=(1,0)^{\mathsf T},\beta=(0,1)^{\mathsf T}$，有

- $\mathscr T(\alpha+\beta)=\mathscr T(1,1)^{\mathsf T}=(1+1,\ 1\cdot 1)^{\mathsf T}=(2,1)^{\mathsf T}$；
- $\mathscr T(\alpha)+\mathscr T(\beta)=(1,0)^{\mathsf T}+(0,1)^{\mathsf T}=(1,1)^{\mathsf T}$。

两者不等，加法不保持，故 $\mathscr T$ 不是线性变换。

补充：第二个分量 $xy$ 是二次式，对数乘 $k$ 有 $\mathscr T(k\alpha)$ 的第二个分量 $=k^2xy\ne k\cdot xy$，数乘同样失败。**检查**：反例只需一条失败即可定论，答案写出一条并留出另一条作说明最稳妥。

---

## 第 2 题（证明）

**最小提示**：必要性用两条定义；充分性取 $k=l=1$ 与 $l=0$。

**解题思路**：把“当且仅当”拆成两个方向。充分性从合并式反推出加法保持与数乘保持。

**完整解答**：

必要性。设 $\mathscr A$ 线性，则对任意 $\alpha,\beta\in V$、$k,l\in\mathbb P$，

$$
\mathscr A(k\alpha+l\beta)=\mathscr A(k\alpha)+\mathscr A(l\beta)=k\mathscr A(\alpha)+l\mathscr A(\beta).
$$

充分性。设上式对任意 $\alpha,\beta,k,l$ 成立。

- 取 $k=l=1$，得 $\mathscr A(\alpha+\beta)=\mathscr A(\alpha)+\mathscr A(\beta)$，加法保持；
- 取 $l=0$，得 $\mathscr A(k\alpha)=k\mathscr A(\alpha)+0=k\mathscr A(\alpha)$，数乘保持。

两条都满足，由定义 2.1.1，$\mathscr A$ 线性。

**检查**：充分性里 $l=0$ 时 $\mathscr A(l\beta)=\mathscr A(0)$ 出现在推导中，是由合并式本身给出的 $\mathscr A(0\cdot\beta)=0\cdot\mathscr A(\beta)=0$，无需另证 $\mathscr A(0)=0$。整条证明没有用到 $V$ 的维数或基，适用于任意线性空间。

---

## 第 3 题（计算）

**最小提示**：表示矩阵的第 $j$ 列是 $\mathscr T(\varepsilon_j)$ 的坐标。

**解题思路**：逐个把标准基向量代入映射，把结果写成列向量拼成矩阵；再用坐标公式验算。

**完整解答**：

$$
\mathscr T(\varepsilon_1)=\mathscr T(1,0,0)^{\mathsf T}=(1,0,1)^{\mathsf T},
$$
$$
\mathscr T(\varepsilon_2)=\mathscr T(0,1,0)^{\mathsf T}=(1,1,0)^{\mathsf T},
$$
$$
\mathscr T(\varepsilon_3)=\mathscr T(0,0,1)^{\mathsf T}=(0,1,1)^{\mathsf T}.
$$

故

$$
A=\begin{pmatrix}1&1&0\\ 0&1&1\\ 1&0&1\end{pmatrix}.
$$

验算：取 $\alpha=\varepsilon_1+\varepsilon_2+\varepsilon_3=(1,1,1)^{\mathsf T}$，坐标 $[\alpha]_\varepsilon=(1,1,1)^{\mathsf T}$。

$$
A[\alpha]_\varepsilon=\begin{pmatrix}1&1&0\\0&1&1\\1&0&1\end{pmatrix}\begin{pmatrix}1\\1\\1\end{pmatrix}=\begin{pmatrix}2\\2\\2\end{pmatrix},
$$

而按映射定义 $\mathscr T(1,1,1)^{\mathsf T}=(1+1,\ 1+1,\ 1+1)^{\mathsf T}=(2,2,2)^{\mathsf T}$，一致。

说明：题目中提到的 $\operatorname{tr}(A)=3$ 与这次验算无关，是两类不同信息；不要把迹当成验证坐标公式的工具。

---

## 第 4 题（计算）

**最小提示**：$2\times2$ 矩阵求逆用 $\frac1{\det}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$；注意 $Q^{-1}$ 乘在左、$Q$ 乘在右。

**解题思路**：先算 $Q^{-1}$，再算 $AQ$，最后算 $Q^{-1}(AQ)$；用迹与行列式在相似下的不变性核对。

**完整解答**：$\det Q=1\cdot(-1)-1\cdot1=-2$，故

$$
Q^{-1}=-\frac12\begin{pmatrix}-1&-1\\-1&1\end{pmatrix}=\frac12\begin{pmatrix}1&1\\1&-1\end{pmatrix}.
$$

先算

$$
AQ=\begin{pmatrix}2&1\\1&-1\end{pmatrix}\begin{pmatrix}1&1\\1&-1\end{pmatrix}=\begin{pmatrix}3&1\\0&2\end{pmatrix},
$$

再算

$$
B=Q^{-1}AQ=\frac12\begin{pmatrix}1&1\\1&-1\end{pmatrix}\begin{pmatrix}3&1\\0&2\end{pmatrix}
=\frac12\begin{pmatrix}3&3\\3&-1\end{pmatrix}
=\begin{pmatrix}\frac32&\frac32\\[2pt]\frac32&-\frac12\end{pmatrix}.
$$

$B$ 与 $A$ 相似（$B=Q^{-1}AQ$），故特征值相同。检查：$\operatorname{tr}(A)=2+(-1)=1$，$\operatorname{tr}(B)=\frac32-\frac12=1$；$\det(A)=-3$，$\det(B)=-\frac34-\frac94=-3$。两者都吻合。

注意：$Q=\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ 满足 $Q^2=2I$，所以 $Q^{-1}=\frac12 Q$，这也是本题可以速算的原因。

---

## 第 5 题（辨析）

**最小提示**：相似只保证特征值相同，特征向量要经过 $Q^{-1}$ 换算。

**解题思路**：写出 $B(Q^{-1}x)=\lambda(Q^{-1}x)$，指出换算关系；再给一个 $Q$ 使 $x$ 不再是 $B$ 的特征向量。

**完整解答**：命题为假。

一般推导：设 $B=Q^{-1}AQ$，$Ax=\lambda x$（$x\ne0$）。则

$$
B(Q^{-1}x)=Q^{-1}AQQ^{-1}x=Q^{-1}Ax=\lambda(Q^{-1}x),
$$

且 $Q^{-1}x\ne0$，所以 $B$ 的特征向量是 $Q^{-1}x$，不是 $x$ 本身。

反例：取 $A=\begin{pmatrix}1&0\\0&2\end{pmatrix}$，$Q=\begin{pmatrix}1&0\\1&1\end{pmatrix}$，则 $Q^{-1}=\begin{pmatrix}1&0\\-1&1\end{pmatrix}$，

$$
B=Q^{-1}AQ=\begin{pmatrix}1&0\\-1&1\end{pmatrix}\begin{pmatrix}1&0\\0&2\end{pmatrix}\begin{pmatrix}1&0\\1&1\end{pmatrix}
=\begin{pmatrix}1&0\\-1&2\end{pmatrix}.
$$

取 $A$ 属于 $\lambda=1$ 的特征向量 $x=(1,0)^{\mathsf T}$，则

$$
Bx=\begin{pmatrix}1&0\\-1&2\end{pmatrix}\begin{pmatrix}1\\0\end{pmatrix}=\begin{pmatrix}1\\-1\end{pmatrix}\ne 1\cdot x,
$$

故 $x$ 不是 $B$ 的特征向量；而 $Q^{-1}x=(1,-1)^{\mathsf T}$ 才是，与一般推导一致。

**检查**：相似变换保持迹、行列式、特征值、特征值的代数重数与几何重数，但不保持特征向量的坐标形式——这是本章最常考的辨析点。

---

## 第 6 题（辨析）

**最小提示**：可逆看 $\det\ne0$；正交看 $A^{\mathsf T}A=I$。

**解题思路**：直接算 $A^{\mathsf T}A$；用一个具体向量看范数变化；说明正向推导成立。

**完整解答**：说法不对。

$A=\begin{pmatrix}1&0\\0&2\end{pmatrix}$ 有 $\det A=2\ne0$，确实可逆。但

$$
A^{\mathsf T}A=\begin{pmatrix}1&0\\0&2\end{pmatrix}^2=\begin{pmatrix}1&0\\0&4\end{pmatrix}\ne I,
$$

不满足正交矩阵定义，所以对应的变换不是正交变换。取 $\alpha=(0,1)^{\mathsf T}$，$\|\alpha\|=1$，而 $A\alpha=(0,2)^{\mathsf T}$，$\|A\alpha\|=2\ne1$，不保范，直接违背定理 2.7.2 的条件（2）。

反过来“正交必可逆”成立：由 $A^{\mathsf T}A=I$ 取行列式得 $\det(A^{\mathsf T})\det(A)=(\det A)^2=1$，故 $\det A=\pm1\ne0$。

**检查**：可逆矩阵集合比正交矩阵集合大得多，不能把“可逆”当“正交”的充分条件。

---

## 第 7 题（证明）

**最小提示**：用极化恒等式从范数恢复内积。

**解题思路**：写出实情形的极化恒等式；用 $\mathscr A$ 的线性性把 $\mathscr A(\alpha\pm\beta)$ 拆开；代入保范条件；复情形另行说明。

**完整解答**：实欧氏空间中，对任意 $\alpha,\beta\in V$ 有极化恒等式

$$
(\alpha,\beta)=\frac14\big(\|\alpha+\beta\|^2-\|\alpha-\beta\|^2\big).
$$

由已知 $\|\mathscr A(\gamma)\|=\|\gamma\|$ 对任意 $\gamma$ 成立，且 $\mathscr A$ 线性，故

$$
\begin{aligned}
(\mathscr A\alpha,\mathscr A\beta)
&=\frac14\big(\|\mathscr A\alpha+\mathscr A\beta\|^2-\|\mathscr A\alpha-\mathscr A\beta\|^2\big)\\
&=\frac14\big(\|\mathscr A(\alpha+\beta)\|^2-\|\mathscr A(\alpha-\beta)\|^2\big)\\
&=\frac14\big(\|\alpha+\beta\|^2-\|\alpha-\beta\|^2\big)\\
&=(\alpha,\beta).
\end{aligned}
$$

所以 $\mathscr A$ 保内积，按定义 2.7.2 是正交变换。

复酉空间的极化恒等式为

$$
(\alpha,\beta)=\frac14\sum_{k=0}^{3}i^k\|\alpha+i^k\beta\|^2,\quad i=\sqrt{-1},
$$

把 $\mathscr A$ 代入同样推导即可得到 $(\mathscr A\alpha,\mathscr A\beta)=(\alpha,\beta)$。教材印刷第 75–76 页（PDF 第 82–83 页）用展开两式相加的办法给出了同一结论。

**检查**：证明中“$\mathscr A$ 线性”是不可省的条件，正是它保证 $\mathscr A\alpha+\mathscr A\beta=\mathscr A(\alpha+\beta)$；只看保范还不够，必须是线性变换。

---

## 第 8 题（综合，2008 年 A 卷第 2 题第（4）问同型）

**最小提示**：逐列写出基向量像的坐标；核解 $A+A^{\mathsf T}=0$；值域用对称矩阵刻画。

**解题思路**：先把 $\mathbb R^{2\times2}$ 的第（1）问基 $E_{11},E_{12},E_{21},E_{22}$ 固定；对四个基向量逐个作用 $T$，把结果在该基下展开得矩阵；由秩算核与值域维数，再给出集合描述；最后用核非零判断可逆性。

**完整解答**：

四个基向量的像：

- $T(E_{11})=E_{11}+E_{11}^{\mathsf T}=2E_{11}$，坐标 $(2,0,0,0)^{\mathsf T}$；
- $T(E_{12})=E_{12}+E_{21}$，坐标 $(0,1,1,0)^{\mathsf T}$；
- $T(E_{21})=E_{21}+E_{12}$，坐标 $(0,1,1,0)^{\mathsf T}$；
- $T(E_{22})=2E_{22}$，坐标 $(0,0,0,2)^{\mathsf T}$。

故

$$
[T]_{\varepsilon}=\begin{pmatrix}
2&0&0&0\\
0&1&1&0\\
0&1&1&0\\
0&0&0&2
\end{pmatrix},
\qquad \operatorname{rank}[T]_{\varepsilon}=3.
$$

核：$T(A)=0\iff A+A^{\mathsf T}=0\iff A^{\mathsf T}=-A$，即 $A$ 为反对称矩阵，

$$
\operatorname{Ker}(T)=\left\{\begin{pmatrix}0&k\\-k&0\end{pmatrix}\ \middle|\ k\in\mathbb R\right\}=\operatorname{span}\{E_{12}-E_{21}\},\quad \dim\operatorname{Ker}(T)=1.
$$

值域：任意 $T(A)=A+A^{\mathsf T}$ 都是对称矩阵；反过来任给对称矩阵 $S$，取 $A=\frac12 S$ 就有 $T(A)=S$。故

$$
R(T)=W=\{2\times2\ \text{实对称矩阵}\}=\operatorname{span}\{E_{11},\ E_{12}+E_{21},\ E_{22}\},\quad \dim R(T)=3.
$$

核对秩–零度：$\dim R(T)+\dim\operatorname{Ker}(T)=3+1=4=\dim\mathbb R^{2\times2}$，符合定理 2.2.2。

可逆性：因为 $\operatorname{Ker}(T)\ne\{0\}$（例如 $E_{12}-E_{21}\ne0$ 却被映到 $0$），$T$ 不是单射，故不可逆；等价地 $\det[T]_{\varepsilon}=0$。

**评分点说明**（对照汇编 PDF 第 56 页参考答案）：写出矩阵给约 2 分，核与值域各约 2 分，核与值域若只写集合不写基会被扣分。建议同时写出集合描述与生成基。
