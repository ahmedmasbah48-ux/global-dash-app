import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useFormik } from 'formik'
import { useCategoriesContext } from '../../context/CategoriesContext'
import { decodeHtmlTags, encodeHtmlTags, slugGenerator, getFirstWord, removeHtmlTags, notify } from '@mbs-dev/react-helpers'
import { PMultiImgUrl, apiUrl, productImgUrl, processAndAppendImage } from '../../helpers/Helpers'
import { CategorieProps, ProductProps } from '../../helpers/Props'
import { useParams } from 'react-router-dom'
import { Loading } from '../../components/Loading/Loading'
import { ProductSchema } from '../../helpers/validation/YupSchema'
import { initProduct } from '../../helpers/validation/FormikHelper'
import { useCategoryWeightContext } from '../../context/MarquesContext'
import CardHeader from '../../components/CardHeader'
import LoadingScreen from '../../components/Loading/LoadingScreen'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import ReactEditor, { config } from '@mbs-dev/react-editor'


const UpdateProduct: React.FC = () => {
  const editorConfig = useMemo(() => config(false), [])

  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingProductData, setIsLoadingProductData] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [imageLoadingStates, setImageLoadingStates] = useState<Record<number, boolean>>({})
  const [latestState, setLatestState] = useState(0)

  const [newImagefile, setNewImageFile] = useState<File | any>(null)
  const [newMultiImage, setNewMultiImage] = useState<File | any>(null)
  const { categories } = useCategoriesContext()
  const [products, setProducts] = useState<ProductProps>()
  const { id } = useParams()
  const [multiImages, setMultiImages] = useState<File[]>([])
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [bestsellerState, setBestsellerState] = useState(0)
  const [subCategories, setSubCategories] = useState<CategorieProps[]>([])
  const [howToUse, setHowToUse] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const newFileInputRef = useRef<HTMLInputElement>(null)
  const [description, setDescription] = useState('')
  const { apiRequest } = useApiRequest()
  const { CategoryWeight } = useCategoryWeightContext()

  const fetchProductData = async () => {
    try {
      setIsLoadingProductData(true)
      const response = await apiRequest({
        route: `${apiUrl}/products/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        setValues({
          image: response.data.image,
          title: response.data.title,
          subtitle: response.data.subtitle,
          subdescription: response.data.subdescription,
          reference: response.data.reference,
          barcode: response.data.barcode,
          categorie: response.data.categorie[0].id,
          subcategorie: response.data.categorie[1] ? response.data.categorie[1].id : '',
          marque: response.data.marque.id,
          sellingPrice: response.data.sellingPrice,
          purchasePriceHT: response.data.purchasePriceHT,
          purchasePriceTTC: response.data.purchasePriceTTC,
          packing: response.data.packing,
        })

        setProducts(response.data)
        if (response.data.description !== undefined) {
          setDescription(decodeHtmlTags(response.data.description))
        }
        else {
          setDescription('')
        }

        if (response.data.howToUse !== undefined) {
          setHowToUse(decodeHtmlTags(response.data.howToUse))
        }
        else {
          setHowToUse('')
        }

        if (response.data.ingredients !== undefined) {
          setIngredients(decodeHtmlTags(response.data.ingredients))
        }
        else {
          setIngredients('')
        }

        setDisponibiliteState(response.data.disponibilite === 'rupture' ? 0 : 1)
        setBestsellerState(response.data.bestseller === 'enable' ? 1 : 0)
        setLatestState(response.data.latest === 'enable' ? 1 : 0)

        const filteredSubCategories = categories.find((category) => category.id === Number(response.data.categorie[0].id))?.subCategory || []
        setSubCategories(filteredSubCategories)
        setIsLoadingProductData(false)
      } else {
        notify.frCustomeErrorNotify()
        setIsLoadingProductData(false)
      }

    } catch {
      notify.frCustomeErrorNotify()
      setIsLoadingProductData(false)
    }
  }

  useEffect(() => {
    fetchProductData()
  }, [])



  const formik = useFormik({
    initialValues: initProduct,
    validationSchema: ProductSchema(categories, subCategories),
    onSubmit: async (values) => {

      const formData = new FormData()
      setIsLoading(true)

      // ------- Start check Product Slug
      const idP = products?.id
      const idC = products?.categorie[0].id

      // const selectedMarque = marques.find((c) => c.id === Number(values.marque))
      // const marqueTitle = getFirstWord(selectedMarque?.title as string)

      const selectedCategorie = categories.find((c) => c.id === Number(values.categorie))
      const categorieTitle = getFirstWord(selectedCategorie?.title as string)

      const slugWithTitle = `${slugGenerator(values.title)}`
      const slugWithRef = `${slugGenerator(values.title)}-${values.reference}`
      // const slugWithMarque = `${slugGenerator(values.title)}-${slugGenerator(marqueTitle as string)}`
      // const slugWithMarqueCategorie = `${slugGenerator(values.title)}-${slugGenerator(marqueTitle as string)}-${slugGenerator(categorieTitle as string)}`

      // const checkSlug = async () => {

      //   const checkBySlugResponse = await apiRequest({
      //     route: `${apiUrl}/check-product-by-sid/${idP}/${slugWithTitle}`,
      //     method: 'GET',
      //   })

      //   if (checkBySlugResponse.status === 200) {
      //     if (checkBySlugResponse.data.message === 'Found') {
      //       const checkBySlugMarqueResponse = await apiRequest({
      //         route: `${apiUrl}/check-product-by-smid/${idP}/${slugWithMarque}/${selectedMarque?.id}`,
      //         method: 'GET',
      //       })

      //       if (checkBySlugMarqueResponse.status === 200) {
      //         if (checkBySlugMarqueResponse.data.message === 'Found') {
      //           const checkBySlugMarqueCatResponse = await apiRequest({
      //             route: `${apiUrl}/check-product-by-smcid/${idP}/${slugWithMarqueCategorie}/${selectedMarque?.id}/${selectedCategorie?.id}`,
      //             method: 'GET',
      //           })

      //           if (checkBySlugMarqueCatResponse.status === 200) {
      //             if (checkBySlugMarqueCatResponse.data.message === 'Found') {
      //               formData.append('slug', slugWithRef)

      //             } else {
      //               formData.append('slug', slugWithMarqueCategorie)
      //             }

      //           } else {
      //             notify.frCustomeErrorNotify()
      //             setIsLoading(false)
      //             return
      //           }

      //         } else {
      //           formData.append('slug', slugWithMarque)
      //         }

      //       } else {
      //         notify.frCustomeErrorNotify()
      //         setIsLoading(false)
      //         return
      //       }

      //     } else {
      //       formData.append('slug', slugWithTitle)
      //     }

      //   } else {
      //     notify.frCustomeErrorNotify()
      //     setIsLoading(false)
      //     return
      //   }

      // }

      // if (products?.title !== values.title || products?.marque.id !== selectedMarque?.id) {
      //   checkSlug()
      //   if (idC !== selectedCategorie) {
      //     checkSlug()
      //   }
      // }
      // ------- End check Product Slug


      // ------- Start Images Proccesing
      if (newImagefile) {
        setIsProcessing(true)
        setImageProcessingProgress(10)

        const imagefileFieldName = 'newImageFile'
        await processAndAppendImage(newImagefile as File, formData, imagefileFieldName)

        setImageProcessingProgress(20)
      }

      if (files.length > 0) {
        setIsProcessing(true)
        const totalTasks = files.length
        let completedTasks = 0

        const imagePromises = files.map(async (file) => {
          const fieldName = "productImages[]"
          await processAndAppendImage(file, formData, fieldName)
          completedTasks++

          const newProgressWidth = (completedTasks / totalTasks) * 90 + 10
          setImageProcessingProgress(newProgressWidth)
        })

        await Promise.all(imagePromises)
      } else {
        setImageProcessingProgress(100)
      }
      // ------- End Images Proccesing


      const meta = removeHtmlTags(description)
      const metaDescription = meta.substring(0, 256)
      const disponibilite = disponibiliteState === 1 ? 'enstock' : 'rupture'
      const bestseller = bestsellerState === 1 ? 'enable' : 'disable'
      const latest = latestState === 1 ? 'enable' : 'disable'


      formData.append('title', values.title)
      formData.append('packing', values.packing ? values.packing : '')
      formData.append('reference', values.reference ? values.reference : '')
      formData.append('barcode', values.barcode)
      formData.append('description', encodeHtmlTags(description))
      formData.append('ingredients', encodeHtmlTags(ingredients))
      formData.append('howToUse', encodeHtmlTags(howToUse))
      formData.append('meta_description', metaDescription)
      formData.append('disponibilite', disponibilite)
      formData.append('bestseller', bestseller)
      formData.append('latest', latest)
      formData.append('subcategorie', values.subcategorie)
      formData.append('sellingPrice', values.sellingPrice)
      formData.append('purchasePriceHT', values.purchasePriceHT ? values.purchasePriceHT : '')
      formData.append('purchasePriceTTC', values.purchasePriceTTC ? values.purchasePriceTTC : '')
      formData.append('categorie', values.categorie)
      formData.append('marque', values.marque)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/update-product/${id}`,
          method: 'POST',
          data: formData
        })

        if (response.status === 200) {
          notify.updateNotify('Produit')
          fetchProductData()
          setNewImageFile(null)
          setIsProcessing(false)
          setImageProcessingProgress(0)
          if (newFileInputRef.current) {
            newFileInputRef.current.value = ''
          }
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
          setIsLoading(false)
        }

      } catch {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const {
    touched,
    errors,
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues
  } = formik

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImageFile(e.target.files[0])
    }
  }

  const handleMultiImageChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
      const updatedImages = [...multiImages]
      updatedImages[index] = e.target.files[0]
      setMultiImages(updatedImages)
      setNewMultiImage(e.target.files[0])
    }
  }

  const DeleteImage = async (imageId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/product_images/${imageId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        notify.deleteNotify('Image')
        fetchProductData()
      }
    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  const UpdateImage = async (imageId: number, index: number) => {
    try {
      if (multiImages[index] === undefined) {
        notify.errorNotify('Aucune image sélectionnée')
      } else {
        const formData = new FormData()
        setImageLoadingStates((prevState) => ({ ...prevState, [imageId]: true }))

        const imagefileFieldName = 'newMultiImage'
        await processAndAppendImage(newMultiImage as File, formData, imagefileFieldName)

        const response = await apiRequest({
          route: `${apiUrl}/update-product-images/${imageId}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          setImageLoadingStates((prevState) => ({ ...prevState, [imageId]: false }))
          notify.updateNotify('Image')
          fetchProductData()
          setNewMultiImage(null)
        }
      }
    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  return (
    <>
      {
        isLoadingProductData ?
          <LoadingScreen />
          :
          <>
            <div className='card mb-5 mb-xl-10'>
              <CardHeader target='product' label='Modifier Un Produit' />

              <div id='product' className='collapse show'>
                <form onSubmit={handleSubmit} noValidate className='form'>
                  <div className='card-body border-top p-9'>

                    <div className='row mb-6'>
                      <div className='col-lg-6 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Nom de produit</label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Nom de produit'
                          name='title'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.title}
                        />
                        {touched.title && errors.title && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.title}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 col-md-3 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Reference</label>

                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Reference'
                          name='reference'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.reference}
                        />
                        {touched.reference && errors.reference && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.reference}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 col-md-3 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Code Barre</label>

                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Code Barre'
                          name='barcode'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.barcode}
                        />
                        {touched.barcode && errors.barcode && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.barcode}</div>
                          </div>
                        )}
                      </div>

                    </div>

                    <div className='row mb-6'>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Prix de vente</label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Prix de vente'
                          name='sellingPrice'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.sellingPrice}
                        />
                        {touched.sellingPrice && errors.sellingPrice && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.sellingPrice}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prix d'achat HT</label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder="Prix d'achat HT"
                          name='purchasePriceHT'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.purchasePriceHT}
                        />
                        {touched.purchasePriceHT && errors.purchasePriceHT && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.purchasePriceHT}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prix d'achat TTC</label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder="Prix d'achat TTC"
                          name='purchasePriceTTC'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.purchasePriceTTC}
                        />
                        {touched.purchasePriceTTC && errors.purchasePriceTTC && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.purchasePriceTTC}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Colisage</label>

                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Colisage'
                          name='packing'
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.packing}
                        />
                        {formik.touched.packing && formik.errors.packing && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{formik.errors.packing}</div>
                          </div>
                        )}
                      </div>

                    </div>

                    <div className="row mb-6">

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                          Disponibilite
                        </label>
                        <div className='form-check form-check-custom form-check-solid form-check-info'>
                          <input
                            type='radio'
                            name='disponibiliteState'
                            id='enstock'
                            className='form-check-input form-check-disponibilite'
                            checked={disponibiliteState === 1}
                            onChange={() => setDisponibiliteState(1)}
                            onBlur={handleBlur}
                            value={1}
                          />
                          <label htmlFor='enstock' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                            En Stock
                          </label>

                          <input
                            type='radio'
                            name='disponibiliteState'
                            id='rupture'
                            className='form-check-input form-check-deactive form-check-disponibilite'
                            checked={disponibiliteState === 0}
                            onChange={() => setDisponibiliteState(0)}
                            onBlur={handleBlur}
                            value={0}
                          />
                          <label htmlFor='rupture' className='fs-5 ms-2 col-form-label fw-bold'>
                            Rupture
                          </label>

                        </div>
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                          Best Seller
                        </label>
                        <div className='form-check form-check-custom form-check-solid form-check-info'>
                          <input
                            type='radio'
                            name='bestsellerState'
                            id='enable'
                            className='form-check-input form-check-disponibilite'
                            checked={bestsellerState === 1}
                            onChange={() => setBestsellerState(1)}
                            onBlur={handleBlur}
                            value={1}
                          />
                          <label htmlFor='enable' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                            Active
                          </label>

                          <input
                            type='radio'
                            name='bestsellerState'
                            id='disable'
                            className='form-check-input form-check-deactive form-check-disponibilite'
                            checked={bestsellerState === 0}
                            onChange={() => setBestsellerState(0)}
                            onBlur={handleBlur}
                            value={0}
                          />
                          <label htmlFor='disable' className='fs-5 ms-2 col-form-label fw-bold'>
                            Disactive
                          </label>

                        </div>
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                          Nouveauté
                        </label>
                        <div className='form-check form-check-custom form-check-solid form-check-info'>
                          <input
                            type='radio'
                            name='latestState'
                            id='enablelatest'
                            className='form-check-input form-check-disponibilite'
                            checked={latestState === 1}
                            onChange={() => setLatestState(1)}
                            onBlur={handleBlur}
                            value={1}
                          />
                          <label htmlFor='enablelatest' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                            Active
                          </label>

                          <input
                            type='radio'
                            name='latestState'
                            id='disablelatest'
                            className='form-check-input form-check-deactive form-check-disponibilite'
                            checked={latestState === 0}
                            onChange={() => setLatestState(0)}
                            onBlur={handleBlur}
                            value={0}
                          />
                          <label htmlFor='disablelatest' className='fs-5 ms-2 col-form-label fw-bold'>
                            Disactive
                          </label>

                        </div>
                      </div>
                    </div>

                    <div className="row mb-6">
                      <div className="col-lg-12 col-md-12 fv-row">
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Description</label>
                        <ReactEditor
                          config={editorConfig}
                          value={description}
                          onChange={(desc: any) => setDescription(desc)}
                        />
                      </div>
                    </div>

                    <div className="row mb-6">
                      <div className="col-lg-12 col-md-12 fv-row">
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Conseils d'Utilisation</label>
                        <ReactEditor
                          config={editorConfig}
                          value={howToUse}
                          onChange={(how: any) => setHowToUse(how)}
                        />
                      </div>
                    </div>

                    <div className="row mb-6">
                      <div className="col-lg-12 col-md-12 fv-row">
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Ingrédients</label>
                        <ReactEditor
                          config={editorConfig}
                          value={ingredients}
                          onChange={(ingr: any) => setIngredients(ingr)}
                        />
                      </div>
                    </div>

                    <div className='row mb-6'>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Marque</label>
                        <select
                          name="marque"
                          className="form-select"
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.marque}
                        >
                          <option value="" disabled>Marque</option>
                          {/* {marques.map((marque: any, index) => {
                            return (
                              <option key={index} value={marque.id}>
                                {marque.title}
                              </option>
                            )
                          })} */}
                        </select>

                        {touched.marque && errors.marque && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.marque}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Categorie</label>

                        <select
                          name="categorie"
                          className="form-select"
                          onChange={(e) => {
                            handleChange(e)
                            const selectedCategory = e.target.value
                            const filteredSubCategories = categories.find((category) => category.id === Number(selectedCategory))?.subCategory || []
                            setSubCategories(filteredSubCategories)
                          }}
                          value={values.categorie}
                          onBlur={handleBlur}
                        >
                          <option value="" disabled>
                            Categorie
                          </option>
                          {categories.map((categorie) => (
                            <option key={categorie.id} value={categorie.id}>
                              {categorie.title}
                            </option>
                          ))}
                        </select>

                        {touched.categorie && errors.categorie && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.categorie}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Sous Categorie</label>

                        <select
                          name="subcategorie"
                          className="form-select"
                          onChange={handleChange}
                          value={values.subcategorie}
                          onBlur={handleBlur}
                        >
                          <option value="">Sous Categorie</option>
                          {subCategories.map((subCategory) => (
                            <option key={subCategory.id} value={subCategory.id}>
                              {subCategory.title}
                            </option>
                          ))}
                        </select>

                        {touched.subcategorie && errors.subcategorie && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{errors.subcategorie}</div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className='row mb-6'>

                      {/* Images */}

                      <div className='col-lg-4 col-md-4 fv-row'>

                        <label className='col-lg-9 col-md-9 col-form-label fw-bold fs-6'>Autre Images</label>

                        <input
                          ref={fileInputRef}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            const { files } = e.target
                            if (files) {
                              setFiles(Array.from(files))
                            }
                          }}
                          type="file"
                          name="productImages"
                          accept=".png, .jpg, .jpeg, .webp"
                          className='form-control form-control-lg form-control-solid'
                          multiple
                        />
                      </div>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nouveau Image</label>
                        <input
                          ref={newFileInputRef}
                          type="file"
                          name="image"
                          accept=".png, .jpg, .jpeg, .webp"
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          onChange={handleImageChange} />

                        {newImagefile ? (
                          <div className='d-flex align-items-center position-absolute'>
                            <div className='symbol symbol-70px'>
                              <img src={URL.createObjectURL(newImagefile)} alt=''
                                className='w-100 shadow rounded mt-3' style={{ height: '140px' }} />
                            </div>
                          </div>
                        ) : (
                          ''
                        )}

                      </div>

                    </div>

                    <div className='col-lg-4 col-md-4 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>l'Image Actuelle</label>

                      <div className='d-flex align-items-center'>
                        <div className='symbolsymbol-70px old-image'>
                          <img
                            src={`${productImgUrl}/${values.image}`}
                            className='w-100 shadow rounded' style={{ height: '140px' }}
                            alt=''
                          />
                        </div>
                      </div>

                    </div>

                  </div>

                  <div className='card-footer d-flex justify-content-between py-6 px-9'>
                    <div className="row w-100">
                      <div className="col-8 text-start">
                        {
                          isProcessing ?
                            <>
                              <h5 className='text-info'>Images processing... {Math.floor(imageProcessingProgress)} %</h5>
                              <div className="processing">
                                <div className="process" style={{ width: `${imageProcessingProgress}%` }}></div>
                              </div>
                            </>
                            :
                            ''
                        }
                      </div>
                      <div className="col-4 text-end">
                        <SubmitButton isLoading={isLoading} buttonLabel='Enregistrer les modifications' />
                      </div>
                    </div>
                  </div>

                </form>
              </div>
            </div>

            {
              products?.productImages && products?.productImages.length > 0 ?
                <div className="card mb-5 mb-xl-10">
                  <div
                    className='card-header border-0 cursor-pointer'
                    role='button'
                    data-bs-toggle='collapse'
                    data-bs-target='#sub'
                    aria-expanded='true'
                    aria-controls='sub'
                  >
                    <div className='card-title m-0'>
                      <h3 className='fw-bolder m-0'>List Des Images</h3>
                    </div>
                  </div>
                  <div id='sub' className='collapse show'>

                    <div className='card-body border-top p-9 d-flex justify-content-start flex-wrap'>

                      {
                        products?.productImages.map((item, index) => {
                          return (
                            <div key={item.id}>
                              <div className="img-card shadow rounded mx-2 mb-5" >
                                <div className="edit-parent d-flex justify-content-between">
                                  <div className="delete-img" onClick={() => DeleteImage(item.id)}>
                                    <i className='bi bi-trash-fill fs-1 del-icon'></i>
                                  </div>

                                  <div className="update-img" onClick={() => UpdateImage(item.id, item.id)}>
                                    {imageLoadingStates[item.id] ? (
                                      <div className="load">
                                        <Loading />
                                      </div>
                                    ) : (
                                      <i className='bi bi-pen-fill fs-4 update-icon'></i>
                                    )}
                                  </div>
                                </div>
                                <div className="img-parent w-100">
                                  {

                                    multiImages[item.id] ?
                                      <img
                                        key={item.id}
                                        src={URL.createObjectURL(multiImages[item.id])}
                                        alt={`img-${item.id}`}
                                        className='w-100 multi-img rounded'
                                      />
                                      :
                                      <img
                                        key={item.id}
                                        src={`${PMultiImgUrl}/${item.image}`}
                                        alt={`img-${item.id}`}
                                        className='w-100 multi-img rounded'
                                      />
                                  }

                                </div>
                                <div className="action pos-r fixed-bottom d-flex justify-content-center">
                                  <input
                                    type="file"
                                    name={`multiImage-${item.id}`}
                                    accept=".png, .jpg, .jpeg, .webp"
                                    className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                                    onChange={(e) => handleMultiImageChange(e, item.id)}
                                  />
                                </div>
                              </div>
                            </div>
                          )
                        }
                        )}

                    </div>
                  </div>
                </div>
                :
                ''
            }
          </>
      }

    </>
  )
}

export default UpdateProduct