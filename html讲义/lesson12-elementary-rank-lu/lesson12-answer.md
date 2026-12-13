# 第12讲答案 · 初等矩阵、满秩分解与三角分解

教材4.1–4.3，印刷117–130页上部 / PDF124–137页相应部分。《矩阵论4》第2–35张。

## 两分钟练习

目标第一列是原第1列加原第2列的3倍，所以右乘因子的第一列是 $(1,3)^{\mathsf T}$，即把3放在第2行第1列。取 $u=e_2,\ v=e_1,\ \sigma=-3$ 得到这个因子。

## 1. 同一个因子左乘和右乘

取 $M=\begin{bmatrix}1&2\\3&4\end{bmatrix}$。从 $I_2$ 出发，将第1行的 $-3$ 倍加给第2行得到 $E$。写出一组 $u,v,\sigma$，分别求 $EM,ME$，并用一句话说清两者各做了哪项操作。

### 最小提示

左乘读行，右乘读列。公式里 $\sigma uv^{\mathsf H}$ 前有负号。

### 解题思路

先在 $I_2$ 的第2行第1列写上 $-3$，再分别按行和按列读结果。

### 完整解答

取 $u=e_2,\ v=e_1,\ \sigma=3$，所以 $E=I_2-3e_2e_1^{\mathsf T}=\begin{bmatrix}1&0\\-3&1\end{bmatrix}$。

$$EM=\begin{bmatrix}1&2\\0&-2\end{bmatrix},\qquad ME=\begin{bmatrix}-5&2\\-9&4\end{bmatrix}.$$

$EM$ 的第2行是 $(3,4)-3(1,2)=(0,-2)$。$ME$ 的第1列是 $(1,3)^{\mathsf T}-3(2,4)^{\mathsf T}=(-5,-9)^{\mathsf T}$。给对应的行或列加回3倍，就恢复 $M$。

## 2. 复数外积、行列式和逆

取 $u=(1,\mathrm i)^{\mathsf T},\ v=(\mathrm i,1)^{\mathsf T},\ \sigma=1$。求 $E$、$\det E$ 和 $E^{-1}$，并求 $Ee_2$。

### 最小提示

先写 $v^{\mathsf H}$，再分别算一列乘一行以及一行乘一列。

### 解题思路

$uv^{\mathsf H}$ 给出矩阵改动，$v^{\mathsf H}u$ 给出可逆性条件。$Ee_2$ 等于 $E$ 的第2列。

### 完整解答

$v^{\mathsf H}=(-\mathrm i,1)$，所以 $v^{\mathsf H}u=-\mathrm i+\mathrm i=0$。

$$E=\begin{bmatrix}1+\mathrm i&-1\\-1&1-\mathrm i\end{bmatrix},\qquad \det E=1.$$

逆矩阵的参数 $\tau=1/(0-1)=-1$，所以

$$E^{-1}=\begin{bmatrix}1-\mathrm i&1\\1&1+\mathrm i\end{bmatrix}.$$

核对时令 $N=uv^{\mathsf H}$，由 $v^{\mathsf H}u=0$ 可得 $N^2=0$，所以 $(I-N)(I+N)=I$。$Ee_2=(-1,1-\mathrm i)^{\mathsf T}$，也等于 $e_2-u$，因为 $v^{\mathsf H}e_2=1$。

## 3. 构造一次 Householder 反射

构造一个 Householder 矩阵 $H$，使 $a=(4,3)^{\mathsf T}$ 变为 $b=(0,5)^{\mathsf T}$。再判断是否能用一个 Householder 矩阵把 $a$ 变为 $\mathrm i a$，说明理由。

### 最小提示

用 $a-b$ 找单位法向量。复数情形还需检查内积。

### 解题思路

先检查两目标分别是否与 $a$ 等长、内积是否为实，再对满足条件的一组构造反射。

### 完整解答

$\|a\|=\|b\|=5$，$a^{\mathsf H}b=15$ 为实数。$a-b=(4,-2)^{\mathsf T}$，取 $w=(2,-1)^{\mathsf T}/\sqrt5$。

$$H=I-2ww^{\mathsf H}=\frac15\begin{bmatrix}-3&4\\4&3\end{bmatrix}.$$

验算 $Ha=\tfrac15(-12+12,16+9)^{\mathsf T}=b$。$\mathrm i a$ 与 $a$ 等长，但 $a^{\mathsf H}(\mathrm i a)=25\mathrm i$，所以单个 Householder 矩阵不能完成第二项映射。

## 4. 为什么两因子满秩，乘积也有秩 r

教材第4章习题6。已知 $B$ 是 $m\times r$ 矩阵、$C$ 是 $r\times n$ 矩阵，且 $\operatorname{rank}B=\operatorname{rank}C=r$。证明 $\operatorname{rank}(BC)=r$。

### 最小提示

将 $BC$ 的每一列看成 $B$ 乘 $C$ 的一列。

### 解题思路

先证 $C$ 的列张成整个 $\mathbb C^r$，再说明 $B$ 的作用让这批列张成什么空间。

### 完整解答

由于 $C$ 的列秩为 $r$ 且每列有 $r$ 个分量，所以 $C$ 的列张成 $\mathbb C^r$。对任意 $z\in\mathbb C^r$，存在 $x\in\mathbb C^n$ 使 $Cx=z$，故 $Bz=BCx$。反过来，每个 $BCx$ 本来就是 $B$ 的输出。因此 $BC$ 与 $B$ 的列空间相同，秩都是 $r$。

例如 $B=(1,3)^{\mathsf T}$、$C=(1,2,-1)$ 时，第一列就得到 $B$，其余列只是它的倍数。这与一般证明中的「$C$ 能输出任意一个中间系数」一致。

## 5. 记录消元倍数，求 LU 和 LDU

教材第4章习题9（2）。设

$$A=\begin{bmatrix}2&3&4\\3&5&2\\4&3&30\end{bmatrix}.$$

求 $A$ 的 $LU$ 与 $LDU$ 分解，写出顺序主子式并回乘验算。

### 最小提示

第一轮倍数为 $\tfrac32$ 和2。第二轮要用消元后第2列的数作比。

### 解题思路

用左上角各块检查存在性。消元后得到 $\widetilde U$，用倍数填 $L$，再从 $\widetilde U$ 的各行提取对角元。

### 完整解答

$\Delta_1=2,\ \Delta_2=10-9=1$，按第一行展开得 $\Delta_3=288-246-44=-2$，可以不换行。做 $R_2\gets R_2-\tfrac32 R_1$、$R_3\gets R_3-2R_1$，得到第2行 $(0,\tfrac12,-4)$、第3行 $(0,-3,22)$。第二轮倍数是 $-3/(\tfrac12)=-6$，故第3行加第2行的6倍，得到 $(0,0,-2)$。

$$L=\begin{bmatrix}1&0&0\\\tfrac32&1&0\\2&-6&1\end{bmatrix},\quad \widetilde U=\begin{bmatrix}2&3&4\\0&\tfrac12&-4\\0&0&-2\end{bmatrix}.$$

回乘时，第2行得到 $(3,\tfrac92+\tfrac12,6-4)=(3,5,2)$，第3行得到 $(4,6-3,8+24-2)=(4,3,30)$。第1行直接保留。取

$$D=\operatorname{diag}(2,\tfrac12,-2),\quad U=\begin{bmatrix}1&\tfrac32&2\\0&1&-8\\0&0&1\end{bmatrix}.$$

$DU=\widetilde U$，所以 $A=LDU$。若加做教材习题10（2），从 $Ly=(0,-5,28)^{\mathsf T}$ 得 $y=(0,-5,-2)^{\mathsf T}$，再求得 $x=(1,-2,1)^{\mathsf T}$，代回得到 $(2-6+4,3-10+2,4-6+30)^{\mathsf T}=(0,-5,28)^{\mathsf T}$。

## 6. 第二轮才换行，L 里要改什么

设 $A=\begin{bmatrix}1&1&0\\2&2&1\\3&4&1\end{bmatrix}$。先不换行做完第一轮，判断为什么原行序无法得到 $A=L\widetilde U$，再给出 $PA=L\widetilde U$ 并验算。

### 最小提示

第一轮结束后，第2、3行第2列分别是0和1。换行时也要重排第一轮记下的两个倍数。

### 解题思路

先把 $A$ 消成第一列只有首项非零的形状。交换第2、3行后得到上三角，再把倍数按最终行序填进 $L$。

### 完整解答

左上角二阶子式为 $1\cdot2-1\cdot2=0$，但 $\det A=-1$。第一轮用倍数2、3，得到

$$\begin{bmatrix}1&1&0\\0&0&1\\0&1&1\end{bmatrix}.$$

换第2、3行，第二轮主元变成1，下面已为0。倍数2、3也随对应的行互换。于是

$$
\begin{aligned}
P&=\begin{bmatrix}1&0&0\\0&0&1\\0&1&0\end{bmatrix},&
L&=\begin{bmatrix}1&0&0\\3&1&0\\2&0&1\end{bmatrix},\\
\widetilde U&=\begin{bmatrix}1&1&0\\0&1&1\\0&0&1\end{bmatrix},&
L\widetilde U&=\begin{bmatrix}1&1&0\\3&4&1\\2&2&1\end{bmatrix}=PA.
\end{aligned}
$$

## 7. 2012 A卷 · 满秩分解

2012-01-09 A卷第三题（1），汇编PDF97页，本问8分。设

$$A=\begin{bmatrix}1&1&0&1\\0&1&1&0\\1&2&1&1\end{bmatrix}.$$

求 $A$ 的满秩分解。

### 最小提示

第3行是前两行之和。继续做一步，把第2个主元上方的1消掉。

### 解题思路

由最简形找主元列号，回原矩阵取两列构成 $B$，再取最简形的非零行构成 $C$。也可以直接看出第3、4列分别怎样由前两列拼成。

### 完整解答

先从第3行依次减去第1、2行，随后 $R_1\gets R_1-R_2$。最简形的两行是 $(1,0,-1,1)$ 和 $(0,1,1,0)$，所以秩为2，主元列是第1、2列。取

$$B=\begin{bmatrix}1&1\\0&1\\1&2\end{bmatrix},\qquad C=\begin{bmatrix}1&0&-1&1\\0&1&1&0\end{bmatrix}.$$

$C$ 前两列为 $I_2$，$B$ 前两行构成行列式为1的二阶方阵，均为秩2。记 $B$ 两列为 $b_1,b_2$，有 $BC=[b_1,b_2,-b_1+b_2,b_1]$。后两列分别是 $(0,1,1)^{\mathsf T},(1,0,1)^{\mathsf T}$，与原题一致。原卷评分还给出另一组因子，两组都可回乘验证。

## 8. 2017 A卷 · LDU 分解

2017-01-05 A卷第三题第2小问，汇编PDF3页，评分条目给5分。设

$$A=\begin{bmatrix}1&0&1\\0&2&2\\1&2&7\end{bmatrix}.$$

作出 $A$ 的 $LDU$ 分解。

### 最小提示

第3行依次减去第1行和第2行，都是减1倍。

### 解题思路

先查 $\Delta_1,\Delta_2,\Delta_3$，再读取消元倍数和上三角因子，最后逐行归一。

### 完整解答

$\Delta_1=1,\ \Delta_2=2$。第3行先减第1行得 $(0,2,6)$，再减第2行得 $(0,0,4)$，行列式仍为 $1\cdot2\cdot4=8$。三个顺序主子式非零。

$$L=\begin{bmatrix}1&0&0\\0&1&0\\1&1&1\end{bmatrix},\qquad D=\operatorname{diag}(1,2,4).$$

$$U=\begin{bmatrix}1&0&1\\0&1&1\\0&0&1\end{bmatrix}.$$

$DU$ 将 $U$ 的三行分别乘 $1,2,4$。左乘 $L$ 保持前两行，同时把这三行全部加起来作为第3行，得 $(1,2,7)$。故 $LDU=A$。
