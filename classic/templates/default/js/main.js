
$(".page>ul>li").click(function () {
    $(this).addClass("current").siblings().removeClass("current");
})
$(".page>ul>li:first-child").click(function () {
    $(this).removeClass("current");
})
$(".page>ul>li:last-child").click(function () {
    $(this).removeClass("current");
})