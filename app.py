import streamlit as st
import streamlit.components.v1 as components

# 1. إعداد الصفحة لتكون واسعة (Full Width)
st.set_page_config(
    page_title="AI Touchless Presenter",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# 2. إزالة حواف Streamlit الافتراضية ليظهر العرض بملء الشاشة
st.markdown("""
    <style>
        /* إزالة الهوامش العلوية والجانبية */
        .block-container {
            padding-top: 0rem !important;
            padding-bottom: 0rem !important;
            padding-left: 0rem !important;
            padding-right: 0rem !important;
            max-width: 100% !important;
        }
        /* إخفاء القائمة العلوية والذيل الخاص بـ Streamlit */
        header {visibility: hidden;}
        footer {visibility: hidden;}
        /* جعل الإطار يأخذ كامل الطول */
        iframe {
            height: 100vh !important; 
            width: 100% !important;
        }
    </style>
""", unsafe_allow_html=True)

# 3. قراءة ملف HTML وعرضه
def load_html():
    with open("index.html", "r", encoding="utf-8") as f:
        html_content = f.read()
    return html_content

html_code = load_html()

# 4. عرض المكون (مع السماح للكاميرا)
# ملاحظة: height=1000 هو رقم تقريبي، CSS بالأعلى سيجبره على ملء الشاشة
components.html(html_code, height=1000, scrolling=False)
